<!-- app/pages/login.vue -->
<script setup lang="ts">
import { extractErrorMessage, useApi, saveTokens } from '~/composables/useApi'

definePageMeta({
    layout: 'default',
    middleware: ['auth'], // guest-only: authenticated users are bounced
})

const { t } = useI18n()
const router = useRouter()
const api = useApi()
const { setUser } = useAppPreferences()

// ---------------------------------------------------------------
// State
// ---------------------------------------------------------------
const step = ref<'identifier' | 'credentials'>('identifier')
const serverError = ref<string | null>(null)
const isSubmitting = ref(false)
const isSendingCode = ref(false)
const codeSent = ref(false)

// Step 1
const identifier = ref('')

// Step 2
const password = ref('')
const code = ref('')
const useCodeMode = ref(false)

// ---------------------------------------------------------------
// Toast
// ---------------------------------------------------------------
const toastMessage = ref<string | null>(null)
const toastType = ref<'success' | 'error' | 'info'>('success')

const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    toastMessage.value = message
    toastType.value = type
}

// ---------------------------------------------------------------
// Identifier-shape detection
// ---------------------------------------------------------------
const isEmail = computed(() =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.value),
)
const isPhone = computed(() =>
    /^\+?[0-9]{10,15}$/.test(identifier.value.replace(/[\s-]/g, '')),
)
const isContact = computed(() => isEmail.value || isPhone.value)
const canRequestCode = computed(() => isContact.value)

// ---------------------------------------------------------------
// Step 1 → Step 2
// ---------------------------------------------------------------
const handleIdentifierSubmit = () => {
    serverError.value = null
    if (!identifier.value.trim()) {
        serverError.value = t('auth.errors.identifierRequired')
        return
    }
    step.value = 'credentials'
    password.value = ''
    code.value = ''
    useCodeMode.value = false
    codeSent.value = false
}

const backToIdentifier = () => {
    step.value = 'identifier'
    serverError.value = null
    codeSent.value = false
}

// ---------------------------------------------------------------
// Request one-time code — hits /auth/verify/
// ---------------------------------------------------------------
const handleRequestCode = async () => {
    serverError.value = null
    isSendingCode.value = true

    try {
        const { error } = await api.post('/auth/verify/', {
            identifier: identifier.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            return
        }

        codeSent.value = true
        useCodeMode.value = true
        showToast(
            t('auth.login.codeSent', { identifier: identifier.value }),
            'info',
        )
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSendingCode.value = false
    }
}

// ---------------------------------------------------------------
// Final login — hits /auth/ with EITHER password OR code
// ---------------------------------------------------------------
const handleLogin = async () => {
    serverError.value = null
    isSubmitting.value = true

    try {
        const body: Record<string, string> = { identifier: identifier.value }

        if (useCodeMode.value) {
            body.code = code.value
        } else {
            body.password = password.value
            body.password_confirm = password.value
        }

        const { data, error } = await api.post<{
            data: {
                access: string
                refresh: string
                user: {
                    pk: number
                    uuid: string
                    username: string
                    email: string | null
                    phone: string | null
                    is_active: boolean
                    is_staff: boolean
                    is_superuser: boolean
                    date_joined: string
                }
            }
        }>('/auth/', body)

        if (error) {
            serverError.value = extractErrorMessage(error)
            return
        }

        if (data?.data) {
            setUser({
                name: data.data.user.username,
                pk: data.data.user.pk,
                email: data.data.user.email,
                phone: data.data.user.phone,
            })
            saveTokens(data.data.access, data.data.refresh)
            await router.push('/dashboard')
        }
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <div class="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-12">
        <div class="w-full max-w-md">
            <div
                class="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <!-- Header -->
                <div class="mb-6 text-center">
                    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                        {{
                            step === 'identifier'
                                ? t('auth.login.title')
                                : t('auth.login.credentialsTitle')
                        }}
                    </h1>
                    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {{
                            step === 'identifier'
                                ? t('auth.login.subtitle')
                                : t('auth.login.credentialsSubtitle', { identifier })
                        }}
                    </p>
                </div>

                <!-- Server error banner -->
                <div v-if="serverError"
                    class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400"
                    role="alert">
                    {{ serverError }}
                </div>

                <!-- ===================================================== -->
                <!-- STEP 1: Identifier                                    -->
                <!-- ===================================================== -->
                <form v-if="step === 'identifier'" class="space-y-4" @submit.prevent="handleIdentifierSubmit">
                    <RabFormField :label="t('auth.fields.identifier')" for="identifier"
                        :hint="t('auth.fields.identifierHint')">
                        <input id="identifier" v-model="identifier" type="text" required autocomplete="username"
                            autofocus class="input-field" :placeholder="t('auth.fields.identifierPlaceholder')" />
                    </RabFormField>

                    <button type="submit" class="btn-primary w-full">
                        {{ t('auth.login.continue') }}
                    </button>
                </form>

                <!-- ===================================================== -->
                <!-- STEP 2: Credentials                                   -->
                <!-- ===================================================== -->
                <form v-else class="space-y-4" @submit.prevent="handleLogin">
                    <!-- Back link -->
                    <button type="button"
                        class="mb-2 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        @click="backToIdentifier">
                        <svg class="h-3 w-3 rtl:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            stroke-width="2" aria-hidden="true">
                            <path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        {{ t('auth.login.changeIdentifier') }}
                    </button>

                    <!-- Code mode -->
                    <template v-if="useCodeMode">
                        <RabFormField :label="t('auth.fields.code')" for="code">
                            <RabCodeInput id="code" v-model="code" :placeholder="t('auth.fields.codePlaceholder')" />
                        </RabFormField>

                        <p v-if="codeSent" class="text-xs text-green-600 dark:text-green-400">
                            {{ t('auth.login.codeSent', { identifier }) }}
                        </p>

                        <div class="flex items-center justify-between text-xs">
                            <button type="button" :disabled="isSendingCode"
                                class="text-primary-600 hover:text-primary-700 disabled:opacity-50 dark:text-primary-400 dark:hover:text-primary-300"
                                @click="handleRequestCode">
                                {{
                                    isSendingCode
                                        ? t('auth.login.resending')
                                        : t('auth.login.resendCode')
                                }}
                            </button>
                            <button type="button"
                                class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                @click="useCodeMode = false">
                                {{ t('auth.login.usePassword') }}
                            </button>
                        </div>
                    </template>

                    <!-- Password mode -->
                    <template v-else>
                        <RabFormField :label="t('auth.fields.password')" for="password">
                            <RabPasswordInput id="password" v-model="password" autocomplete="current-password"
                                :placeholder="t('auth.fields.passwordPlaceholder')" required />
                        </RabFormField>

                        <button v-if="canRequestCode" type="button" :disabled="isSendingCode"
                            class="btn-secondary w-full" @click="handleRequestCode">
                            {{
                                isSendingCode
                                    ? t('auth.login.sendingCode')
                                    : t('auth.login.requestCode')
                            }}
                        </button>
                    </template>

                    <button type="submit" :disabled="isSubmitting" class="btn-primary w-full">
                        <span v-if="isSubmitting">{{ t('auth.login.submitting') }}</span>
                        <span v-else>
                            {{
                                useCodeMode
                                    ? t('auth.login.submitCode')
                                    : t('auth.login.submitPassword')
                            }}
                        </span>
                    </button>
                </form>

                <!-- Footer link -->
                <div class="mt-6 text-center">
                    <NuxtLink to="/password/reset"
                        class="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400">
                        {{ t('auth.login.forgotPassword') }}
                    </NuxtLink>
                </div>
            </div>
        </div>

        <!-- Toast -->
        <RabToast :message="toastMessage" :type="toastType" @dismiss="toastMessage = null" />
    </div>
</template>