<!-- app/pages/password/reset.vue -->
<script setup lang="ts">
import { extractErrorMessage, useApi } from '~/composables/useApi'

definePageMeta({
    layout: 'default',
    middleware: ['auth'], // guest-only: authenticated users are bounced
})

const { t } = useI18n()
const router = useRouter()
const api = useApi()

// ---------------------------------------------------------------
// State
// ---------------------------------------------------------------
const step = ref<'request' | 'confirm' | 'success'>('request')
const serverError = ref<string | null>(null)
const isSubmitting = ref(false)
const isSendingCode = ref(false)
const codeSent = ref(false)

// Step 1
const identifier = ref('')

// Step 2
const code = ref('')
const newPassword = ref('')
const newPasswordConfirm = ref('')

// ---------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------
const passwordsMatch = computed(
    () => newPassword.value === newPasswordConfirm.value,
)
const passwordValid = computed(
    () =>
        newPassword.value.length >= 8 && passwordsMatch.value,
)

// ---------------------------------------------------------------
// Step 1: request reset code
// ---------------------------------------------------------------
const handleRequest = async () => {
    serverError.value = null
    if (!identifier.value.trim()) {
        serverError.value = t('auth.errors.identifierRequired')
        return
    }
    isSubmitting.value = true

    try {
        const { error } = await api.post('/auth/password/reset/request/', {
            identifier: identifier.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            return
        }

        // Note: the backend intentionally returns a success-shaped response
        // even when the user doesn't exist (enumeration prevention). We
        // always advance to the confirm step.
        codeSent.value = true
        step.value = 'confirm'
    } catch {
        serverError.value = t('auth.errors.unexpected')
    } finally {
        isSubmitting.value = false
    }
}

// ---------------------------------------------------------------
// Step 2: confirm reset (code + new password)
// ---------------------------------------------------------------
const handleConfirm = async () => {
    serverError.value = null

    if (!code.value.trim()) {
        serverError.value = t('auth.errors.codeRequired')
        return
    }
    if (!passwordValid.value) {
        serverError.value = passwordsMatch.value
            ? t('auth.errors.passwordTooShort')
            : t('auth.errors.passwordMismatch')
        return
    }

    isSubmitting.value = true

    try {
        const { error } = await api.post('/auth/password/reset/', {
            identifier: identifier.value,
            code: code.value,
            new_password: newPassword.value,
            new_password_confirm: newPasswordConfirm.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            return
        }

        step.value = 'success'
    } catch {
        serverError.value = t('auth.errors.unexpected')
    } finally {
        isSubmitting.value = false
    }
}

// ---------------------------------------------------------------
// Resend code
// ---------------------------------------------------------------
const handleResendCode = async () => {
    serverError.value = null
    isSendingCode.value = true

    try {
        const { error } = await api.post('/auth/password/reset/request/', {
            identifier: identifier.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            return
        }

        codeSent.value = true
    } catch {
        serverError.value = t('auth.errors.unexpected')
    } finally {
        isSendingCode.value = false
    }
}

// ---------------------------------------------------------------
// Navigation helpers
// ---------------------------------------------------------------
const backToRequest = () => {
    step.value = 'request'
    serverError.value = null
    code.value = ''
    newPassword.value = ''
    newPasswordConfirm.value = ''
    codeSent.value = false
}
</script>

<template>
    <div class="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-12">
        <div class="w-full max-w-md">
            <div class="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm
               dark:border-gray-800 dark:bg-gray-900">
                <!-- ===================================================== -->
                <!-- SUCCESS                                               -->
                <!-- ===================================================== -->
                <div v-if="step === 'success'" class="text-center">
                    <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center
                   rounded-full bg-green-100 text-green-600
                   dark:bg-green-900/30 dark:text-green-400">
                        <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                            aria-hidden="true">
                            <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                        {{ t('auth.passwordReset.successTitle') }}
                    </h1>
                    <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {{ t('auth.passwordReset.successMessage') }}
                    </p>
                    <NuxtLink to="/login" class="mt-6 inline-flex w-full items-center justify-center rounded-lg
                   bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white
                   transition-colors hover:bg-primary-700
                   focus:outline-none focus-visible:ring-2
                   focus-visible:ring-primary-500 focus-visible:ring-offset-2
                   dark:focus-visible:ring-offset-gray-900">
                        {{ t('auth.passwordReset.goToLogin') }}
                    </NuxtLink>
                </div>

                <!-- ===================================================== -->
                <!-- REQUEST CODE                                          -->
                <!-- ===================================================== -->
                <template v-else>
                    <!-- Header -->
                    <div class="mb-6 text-center">
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                            {{
                                step === 'request'
                                    ? t('auth.passwordReset.requestTitle')
                                    : t('auth.passwordReset.confirmTitle')
                            }}
                        </h1>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {{
                                step === 'request'
                                    ? t('auth.passwordReset.requestSubtitle')
                                    : t('auth.passwordReset.confirmSubtitle', { identifier })
                            }}
                        </p>
                    </div>

                    <!-- Server error banner -->
                    <div v-if="serverError" class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3
                   text-sm text-red-700
                   dark:border-red-800 dark:bg-red-900/20 dark:text-red-400" role="alert">
                        {{ serverError }}
                    </div>

                    <!-- ===================================================== -->
                    <!-- STEP 1: Identifier                                    -->
                    <!-- ===================================================== -->
                    <form v-if="step === 'request'" class="space-y-4" @submit.prevent="handleRequest">
                        <div>
                            <label for="identifier"
                                class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('auth.fields.identifier') }}
                            </label>
                            <input id="identifier" v-model="identifier" type="text" required autocomplete="username"
                                autofocus class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-sm text-gray-900 placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('auth.fields.identifierPlaceholder')" />
                            <p class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                                {{ t('auth.fields.identifierHint') }}
                            </p>
                        </div>

                        <button type="submit" :disabled="isSubmitting" class="w-full rounded-lg bg-primary-600 px-4 py-2.5 text-sm
                     font-semibold text-white transition-colors hover:bg-primary-700
                     focus:outline-none focus-visible:ring-2
                     focus-visible:ring-primary-500 focus-visible:ring-offset-2
                     disabled:cursor-not-allowed disabled:opacity-60
                     dark:focus-visible:ring-offset-gray-900">
                            <span v-if="isSubmitting">
                                {{ t('auth.passwordReset.submittingRequest') }}
                            </span>
                            <span v-else>
                                {{ t('auth.passwordReset.submitRequest') }}
                            </span>
                        </button>
                    </form>

                    <!-- ===================================================== -->
                    <!-- STEP 2: Code + new password                           -->
                    <!-- ===================================================== -->
                    <form v-else class="space-y-4" @submit.prevent="handleConfirm">
                        <!-- Back link -->
                        <button type="button" class="mb-2 inline-flex items-center gap-1 text-xs text-gray-500
                     hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200" @click="backToRequest">
                            <svg class="h-3 w-3 rtl:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" aria-hidden="true">
                                <path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                            {{ t('auth.passwordReset.changeIdentifier') }}
                        </button>

                        <!-- Code -->
                        <div>
                            <label for="code" class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('auth.fields.code') }}
                            </label>
                            <input id="code" v-model="code" type="text" inputmode="numeric" pattern="[0-9]{6}"
                                maxlength="6" required autocomplete="one-time-code" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-center text-lg tracking-widest text-gray-900
                       placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('auth.fields.codePlaceholder')" />
                            <p v-if="codeSent" class="mt-1.5 text-xs text-green-600 dark:text-green-400">
                                {{ t('auth.passwordReset.codeSent', { identifier }) }}
                            </p>
                        </div>

                        <!-- New password -->
                        <div>
                            <label for="new-password"
                                class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('auth.fields.newPassword') }}
                            </label>
                            <input id="new-password" v-model="newPassword" type="password" required
                                autocomplete="new-password" minlength="8" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-sm text-gray-900 placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('auth.fields.newPasswordPlaceholder')" />
                        </div>

                        <!-- Confirm password -->
                        <div>
                            <label for="new-password-confirm"
                                class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('auth.fields.newPasswordConfirm') }}
                            </label>
                            <input id="new-password-confirm" v-model="newPasswordConfirm" type="password" required
                                autocomplete="new-password" minlength="8" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-sm text-gray-900 placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('auth.fields.newPasswordConfirmPlaceholder')" />
                            <!-- Inline mismatch hint -->
                            <p v-if="newPasswordConfirm && !passwordsMatch"
                                class="mt-1.5 text-xs text-red-600 dark:text-red-400">
                                {{ t('auth.errors.passwordMismatch') }}
                            </p>
                        </div>

                        <!-- Resend code -->
                        <div class="flex items-center justify-end text-xs">
                            <button type="button" :disabled="isSendingCode" class="text-primary-600 hover:text-primary-700
                       disabled:opacity-50 dark:text-primary-400
                       dark:hover:text-primary-300" @click="handleResendCode">
                                {{
                                    isSendingCode
                                        ? t('auth.passwordReset.resending')
                                        : t('auth.passwordReset.resendCode')
                                }}
                            </button>
                        </div>

                        <!-- Submit -->
                        <button type="submit" :disabled="isSubmitting || !passwordValid" class="w-full rounded-lg bg-primary-600 px-4 py-2.5 text-sm
                     font-semibold text-white transition-colors hover:bg-primary-700
                     focus:outline-none focus-visible:ring-2
                     focus-visible:ring-primary-500 focus-visible:ring-offset-2
                     disabled:cursor-not-allowed disabled:opacity-60
                     dark:focus-visible:ring-offset-gray-900">
                            <span v-if="isSubmitting">
                                {{ t('auth.passwordReset.submittingConfirm') }}
                            </span>
                            <span v-else>
                                {{ t('auth.passwordReset.submitConfirm') }}
                            </span>
                        </button>
                    </form>
                </template>

                <!-- Footer link -->
                <div v-if="step !== 'success'" class="mt-6 text-center">
                    <NuxtLink to="/login" class="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400">
                        {{ t('auth.passwordReset.backToLogin') }}
                    </NuxtLink>
                </div>
            </div>
        </div>
    </div>
</template>
