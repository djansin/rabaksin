<script setup lang="ts">
import { extractErrorMessage, useApi } from '~/composables/useApi'
import { normalizePhone, isValidPhone } from '~/composables/usePhoneNormalizer'

definePageMeta({
    layout: 'default',
    middleware: ['authenticated'],
})

const { t } = useI18n()
const api = useApi()
const { user, setUser, logout } = useAppPreferences()

// ---------------------------------------------------------------
// Toast state
// ---------------------------------------------------------------
const toastMessage = ref<string | null>(null)
const toastType = ref<'success' | 'error' | 'info'>('success')

const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    toastMessage.value = message
    toastType.value = type
}

// ---------------------------------------------------------------
// Refresh user from /auth/me/ on mount
// ---------------------------------------------------------------
const meResponse = await api.get<{
    data: {
        pk: number
        uuid: string
        username: string
        email: string | null
        phone: string | null
        is_active: boolean
        is_staff: boolean
        is_superuser: boolean
        date_joined: string
        last_login: string | null
    }
}>('/auth/me/')

if (meResponse.data?.data) {
    setUser({
        name: meResponse.data.data.username,
        pk: meResponse.data.data.pk,
        email: meResponse.data.data.email,
        phone: meResponse.data.data.phone,
    })
}

if (meResponse.error) {
    showToast(extractErrorMessage(meResponse.error), 'error')
}

// ---------------------------------------------------------------
// Editing state
// ---------------------------------------------------------------
type EditingField = 'username' | 'email' | 'phone' | 'password' | null
const editing = ref<EditingField>(null)
const serverError = ref<string | null>(null)

const cancelEdit = () => {
    editing.value = null
    serverError.value = null
}

// ---------------------------------------------------------------
// Username
// ---------------------------------------------------------------
const newUsername = ref('')
const isSavingUsername = ref(false)

const startEditUsername = () => {
    editing.value = 'username'
    newUsername.value = user.value?.name || ''
    serverError.value = null
}

const saveUsername = async () => {
    serverError.value = null
    if (!newUsername.value.trim()) {
        serverError.value = t('account.errors.usernameRequired')
        return
    }
    isSavingUsername.value = true

    try {
        const { error } = await api.post('/auth/me/username/', {
            new_username: newUsername.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        setUser({ ...user.value!, name: newUsername.value })
        showToast(t('account.username.success'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSavingUsername.value = false
    }
}

// ---------------------------------------------------------------
// Email (two-step: request code → confirm)
// ---------------------------------------------------------------
const newEmail = ref('')
const emailCode = ref('')
const emailCodeSent = ref(false)
const isSendingEmailCode = ref(false)
const isConfirmingEmail = ref(false)

const startEditEmail = () => {
    editing.value = 'email'
    newEmail.value = user.value?.email || ''
    emailCode.value = ''
    emailCodeSent.value = false
    serverError.value = null
}

const requestEmailCode = async () => {
    serverError.value = null
    if (!newEmail.value.trim()) {
        serverError.value = t('account.errors.emailRequired')
        return
    }
    isSendingEmailCode.value = true

    try {
        const { error } = await api.post('/auth/me/email/change/request/', {
            new_email: newEmail.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        emailCodeSent.value = true
        showToast(t('account.email.codeSent', { email: newEmail.value }), 'info')
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSendingEmailCode.value = false
    }
}

const confirmEmailChange = async () => {
    serverError.value = null
    if (!emailCode.value.trim()) {
        serverError.value = t('account.errors.codeRequired')
        return
    }
    isConfirmingEmail.value = true

    try {
        const { error } = await api.post('/auth/me/email/change/', {
            new_email: newEmail.value,
            code: emailCode.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        setUser({ ...user.value!, email: newEmail.value })
        showToast(t('account.email.success'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isConfirmingEmail.value = false
    }
}

// ---------------------------------------------------------------
// Phone (two-step: request code → confirm)
// ---------------------------------------------------------------
const newPhone = ref('')
const phoneCode = ref('')
const phoneCodeSent = ref(false)
const isSendingPhoneCode = ref(false)
const isConfirmingPhone = ref(false)

// Normalized form of the current input — always E.164 or null
const normalizedPhone = computed(() => normalizePhone(newPhone.value))
const phoneValid = computed(() => normalizedPhone.value !== null)

const startEditPhone = () => {
    editing.value = 'phone'
    newPhone.value = user.value?.phone || ''
    phoneCode.value = ''
    phoneCodeSent.value = false
    serverError.value = null
}

const requestPhoneCode = async () => {
    serverError.value = null
    if (!newPhone.value.trim()) {
        serverError.value = t('account.errors.phoneRequired')
        return
    }
    if (!phoneValid.value) {
        serverError.value = t('account.errors.phoneInvalid')
        return
    }

    // Always send the E.164 form to the backend
    const normalized = normalizedPhone.value!

    isSendingPhoneCode.value = true

    try {
        const { error } = await api.post('/auth/me/phone/change/request/', {
            new_phone: normalized,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        phoneCodeSent.value = true
        showToast(t('account.phone.codeSent', { phone: normalized }), 'info')
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSendingPhoneCode.value = false
    }
}

const confirmPhoneChange = async () => {
    serverError.value = null
    if (!phoneCode.value.trim()) {
        serverError.value = t('account.errors.codeRequired')
        return
    }
    if (!phoneValid.value) {
        serverError.value = t('account.errors.phoneInvalid')
        return
    }

    const normalized = normalizedPhone.value!

    isConfirmingPhone.value = true

    try {
        const { error } = await api.post('/auth/me/phone/change/', {
            new_phone: normalized,
            code: phoneCode.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        setUser({ ...user.value!, phone: normalized })
        showToast(t('account.phone.success'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isConfirmingPhone.value = false
    }
}

// ---------------------------------------------------------------
// Password change
// ---------------------------------------------------------------
const currentPassword = ref('')
const newPassword = ref('')
const newPasswordConfirm = ref('')
const isChangingPassword = ref(false)

const startEditPassword = () => {
    editing.value = 'password'
    currentPassword.value = ''
    newPassword.value = ''
    newPasswordConfirm.value = ''
    serverError.value = null
}

const passwordsMatch = computed(
    () => newPassword.value === newPasswordConfirm.value,
)
const passwordValid = computed(
    () => newPassword.value.length >= 8 && passwordsMatch.value,
)

const changePassword = async () => {
    serverError.value = null

    if (!currentPassword.value) {
        serverError.value = t('account.errors.passwordRequired')
        return
    }
    if (!passwordValid.value) {
        serverError.value = passwordsMatch.value
            ? t('account.errors.passwordTooShort')
            : t('account.errors.passwordMismatch')
        return
    }

    isChangingPassword.value = true

    try {
        const { error } = await api.post('/auth/me/password/', {
            current_password: currentPassword.value,
            new_password: newPassword.value,
            new_password_confirm: newPasswordConfirm.value,
        })

        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }

        showToast(t('account.password.success'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isChangingPassword.value = false
    }
}

// ---------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------
const sessions = ref<
    Array<{
        jti: string
        username: string
        created_at: string
        expires_at: string
    }>
>([])
const isLoadingSessions = ref(false)
const revokingJti = ref<string | null>(null)

const loadSessions = async () => {
    isLoadingSessions.value = true
    try {
        const { data, error } = await api.get<{
            data: Array<{
                jti: string
                username: string
                created_at: string
                expires_at: string
            }>
        }>('/auth/sessions/')

        if (error) {
            showToast(extractErrorMessage(error), 'error')
            return
        }

        // `data` is the envelope { message, code, data: [...] }
        sessions.value = data?.data ?? []
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isLoadingSessions.value = false
    }
}

const revokeSession = async (jti: string) => {
    if (!confirm(t('account.sessions.revokeConfirm'))) return

    revokingJti.value = jti
    try {
        const { error } = await api.delete(`/auth/sessions/${jti}/`)
        if (error) {
            showToast(extractErrorMessage(error), 'error')
            return
        }
        sessions.value = sessions.value.filter(s => s.jti !== jti)
        showToast(t('account.sessions.revoked'), 'success')
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        revokingJti.value = null
    }
}

const revokeAllSessions = async () => {
    if (!confirm(t('account.signOut.allConfirm'))) return

    try {
        const { error } = await api.post('/auth/signout/', { all_devices: true })
        if (error) {
            showToast(extractErrorMessage(error), 'error')
            return
        }
        logout()
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    }
}

onMounted(loadSessions)
</script>

<template>
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mb-8">
            <h1 class="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                {{ t('account.title') }}
            </h1>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {{ t('account.subtitle') }}
            </p>
        </div>

        <!-- Toast -->
        <AppToast :message="toastMessage" :type="toastType" @dismiss="toastMessage = null" />

        <!-- ============================================================ -->
        <!-- Profile section                                              -->
        <!-- ============================================================ -->
        <section class="mb-8">
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider
               text-gray-500 dark:text-gray-400">
                {{ t('account.sections.profile') }}
            </h2>

            <div class="divide-y divide-gray-200 rounded-2xl border border-gray-200
               bg-white dark:divide-gray-800 dark:border-gray-800
               dark:bg-gray-900">
                <!-- Username -->
                <div class="p-6">
                    <div class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.username') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.name || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <button v-if="editing !== 'username'" type="button" class="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5
                     text-sm font-medium text-gray-700 transition-colors
                     hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300
                     dark:hover:bg-gray-800" @click="startEditUsername">
                            {{ t('account.actions.change') }}
                        </button>
                    </div>

                    <form v-if="editing === 'username'" class="mt-4 space-y-3" @submit.prevent="saveUsername">
                        <input v-model="newUsername" type="text" required class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm text-gray-900 placeholder-gray-400
                     focus:border-primary-500 focus:outline-none focus:ring-2
                     focus:ring-primary-500/20
                     dark:border-gray-700 dark:bg-gray-800 dark:text-white
                     dark:placeholder-gray-500" :placeholder="t('account.username.placeholder')" />
                        <div class="flex items-center gap-2">
                            <button type="submit" :disabled="isSavingUsername" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                       text-white transition-colors hover:bg-primary-700
                       disabled:cursor-not-allowed disabled:opacity-60">
                                {{ isSavingUsername ? t('account.actions.verifying') : t('account.actions.save') }}
                            </button>
                            <button type="button" class="rounded-lg border border-gray-300 px-4 py-2 text-sm
                       font-medium text-gray-700 hover:bg-gray-50
                       dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Email -->
                <div class="p-6">
                    <div class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.email') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.email || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <button v-if="editing !== 'email'" type="button" class="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5
                     text-sm font-medium text-gray-700 transition-colors
                     hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300
                     dark:hover:bg-gray-800" @click="startEditEmail">
                            {{ t('account.actions.change') }}
                        </button>
                    </div>

                    <div v-if="editing === 'email'" class="mt-4 space-y-3">
                        <input v-model="newEmail" type="email" required class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm text-gray-900 placeholder-gray-400
                     focus:border-primary-500 focus:outline-none focus:ring-2
                     focus:ring-primary-500/20
                     dark:border-gray-700 dark:bg-gray-800 dark:text-white
                     dark:placeholder-gray-500" :placeholder="t('account.email.placeholder')" />

                        <button v-if="!emailCodeSent" type="button" :disabled="isSendingEmailCode" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                     text-white transition-colors hover:bg-primary-700
                     disabled:cursor-not-allowed disabled:opacity-60" @click="requestEmailCode">
                            {{ isSendingEmailCode ? t('account.actions.sendingCode') : t('account.actions.sendCode') }}
                        </button>

                        <template v-else>
                            <input v-model="emailCode" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6"
                                required autocomplete="one-time-code" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-center text-lg tracking-widest text-gray-900
                       placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('account.email.codePlaceholder')" />
                            <div class="flex items-center gap-2">
                                <button type="button" :disabled="isConfirmingEmail" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                         text-white transition-colors hover:bg-primary-700
                         disabled:cursor-not-allowed disabled:opacity-60" @click="confirmEmailChange">
                                    {{ isConfirmingEmail ? t('account.actions.verifying') : t('account.actions.verify')
                                    }}
                                </button>
                                <button type="button" class="rounded-lg border border-gray-300 px-4 py-2 text-sm
                         font-medium text-gray-700 hover:bg-gray-50
                         dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="cancelEdit">
                                    {{ t('account.actions.cancel') }}
                                </button>
                            </div>
                        </template>
                    </div>
                </div>

                <!-- Phone -->
                <div class="p-6">
                    <div class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.phone') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.phone || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <button v-if="editing !== 'phone'" type="button" class="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5
                     text-sm font-medium text-gray-700 transition-colors
                     hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300
                     dark:hover:bg-gray-800" @click="startEditPhone">
                            {{ t('account.actions.change') }}
                        </button>
                    </div>

                    <div v-if="editing === 'phone'" class="mt-4 space-y-3">
                        <div>
                            <label for="new-phone"
                                class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.phone.newPhone') }}
                            </label>
                            <input id="new-phone" v-model="newPhone" type="tel" required inputmode="tel" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-sm text-gray-900 placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('account.phone.placeholder')" />
                            <p class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                                {{ t('account.phone.hint') }}
                            </p>

                            <!-- Live preview of the normalized form -->
                            <p v-if="newPhone && phoneValid" class="mt-1.5 text-xs text-green-600 dark:text-green-400">
                                {{ normalizedPhone }}
                            </p>
                            <p v-else-if="newPhone && !phoneValid"
                                class="mt-1.5 text-xs text-red-600 dark:text-red-400">
                                {{ t('account.errors.phoneInvalid') }}
                            </p>
                        </div>

                        <button v-if="!phoneCodeSent" type="button" :disabled="isSendingPhoneCode || !phoneValid" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                     text-white transition-colors hover:bg-primary-700
                     disabled:cursor-not-allowed disabled:opacity-60" @click="requestPhoneCode">
                            {{ isSendingPhoneCode ? t('account.actions.sendingCode') : t('account.actions.sendCode') }}
                        </button>

                        <template v-else>
                            <input v-model="phoneCode" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6"
                                required autocomplete="one-time-code" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                       text-center text-lg tracking-widest text-gray-900
                       placeholder-gray-400
                       focus:border-primary-500 focus:outline-none focus:ring-2
                       focus:ring-primary-500/20
                       dark:border-gray-700 dark:bg-gray-800 dark:text-white
                       dark:placeholder-gray-500" :placeholder="t('account.phone.codePlaceholder')" />
                            <div class="flex items-center gap-2">
                                <button type="button" :disabled="isConfirmingPhone" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                         text-white transition-colors hover:bg-primary-700
                         disabled:cursor-not-allowed disabled:opacity-60" @click="confirmPhoneChange">
                                    {{ isConfirmingPhone ? t('account.actions.verifying') : t('account.actions.verify')
                                    }}
                                </button>
                                <button type="button" class="rounded-lg border border-gray-300 px-4 py-2 text-sm
                         font-medium text-gray-700 hover:bg-gray-50
                         dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="cancelEdit">
                                    {{ t('account.actions.cancel') }}
                                </button>
                            </div>
                        </template>
                    </div>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Security section                                             -->
        <!-- ============================================================ -->
        <section class="mb-8">
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider
               text-gray-500 dark:text-gray-400">
                {{ t('account.sections.security') }}
            </h2>

            <div class="rounded-2xl border border-gray-200 bg-white p-6
               dark:border-gray-800 dark:bg-gray-900">
                <div v-if="editing !== 'password'">
                    <button type="button" class="inline-flex items-center gap-2 rounded-lg border
                   border-gray-300 px-4 py-2 text-sm font-medium text-gray-700
                   transition-colors hover:bg-gray-50
                   dark:border-gray-700 dark:text-gray-300
                   dark:hover:bg-gray-800" @click="startEditPassword">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            aria-hidden="true">
                            <rect x="3" y="11" width="18" height="11" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke-linecap="round" />
                        </svg>
                        {{ t('account.actions.changePassword') }}
                    </button>
                </div>

                <form v-else class="space-y-3" @submit.prevent="changePassword">
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.current') }}
                        </label>
                        <input v-model="currentPassword" type="password" required autocomplete="current-password" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm text-gray-900 placeholder-gray-400
                     focus:border-primary-500 focus:outline-none focus:ring-2
                     focus:ring-primary-500/20
                     dark:border-gray-700 dark:bg-gray-800 dark:text-white
                     dark:placeholder-gray-500" :placeholder="t('account.password.currentPlaceholder')" />
                    </div>
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.new') }}
                        </label>
                        <input v-model="newPassword" type="password" required minlength="8" autocomplete="new-password"
                            class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm text-gray-900 placeholder-gray-400
                     focus:border-primary-500 focus:outline-none focus:ring-2
                     focus:ring-primary-500/20
                     dark:border-gray-700 dark:bg-gray-800 dark:text-white
                     dark:placeholder-gray-500" :placeholder="t('account.password.newPlaceholder')" />
                    </div>
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.confirm') }}
                        </label>
                        <input v-model="newPasswordConfirm" type="password" required minlength="8"
                            autocomplete="new-password" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm text-gray-900 placeholder-gray-400
                     focus:border-primary-500 focus:outline-none focus:ring-2
                     focus:ring-primary-500/20
                     dark:border-gray-700 dark:bg-gray-800 dark:text-white
                     dark:placeholder-gray-500" :placeholder="t('account.password.confirmPlaceholder')" />
                        <p v-if="newPasswordConfirm && !passwordsMatch"
                            class="mt-1.5 text-xs text-red-600 dark:text-red-400">
                            {{ t('account.errors.passwordMismatch') }}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="submit" :disabled="isChangingPassword || !passwordValid" class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold
                     text-white transition-colors hover:bg-primary-700
                     disabled:cursor-not-allowed disabled:opacity-60">
                            {{ isChangingPassword ? t('account.actions.verifying') : t('account.password.submit') }}
                        </button>
                        <button type="button" class="rounded-lg border border-gray-300 px-4 py-2 text-sm
                     font-medium text-gray-700 hover:bg-gray-50
                     dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="cancelEdit">
                            {{ t('account.actions.cancel') }}
                        </button>
                    </div>
                </form>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Sessions section                                             -->
        <!-- ============================================================ -->
        <section class="mb-8">
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider
               text-gray-500 dark:text-gray-400">
                {{ t('account.sections.sessions') }}
            </h2>

            <div class="overflow-hidden rounded-2xl border border-gray-200
               bg-white dark:border-gray-800 dark:bg-gray-900">
                <div v-if="isLoadingSessions" class="p-6 text-center text-sm text-gray-500">
                    ...
                </div>
                <div v-else-if="sessions.length === 0" class="p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    {{ t('account.sessions.empty') }}
                </div>
                <ul v-else class="divide-y divide-gray-200 dark:divide-gray-800">
                    <li v-for="session in sessions" :key="session.jti"
                        class="flex items-center justify-between gap-4 p-4">
                        <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-medium text-gray-900 dark:text-white">
                                {{ session.jti }}
                            </p>
                            <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                {{ t('account.sessions.createdAt') }}:
                                {{ new Date(session.created_at).toLocaleString() }}
                                · {{ t('account.sessions.expiresAt') }}:
                                {{ new Date(session.expires_at).toLocaleString() }}
                            </p>
                        </div>
                        <button type="button" :disabled="revokingJti === session.jti" class="shrink-0 rounded-lg border border-red-300 px-3 py-1.5
                     text-xs font-medium text-red-600 transition-colors
                     hover:bg-red-50 disabled:opacity-50
                     dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                            @click="revokeSession(session.jti)">
                            {{
                                revokingJti === session.jti
                                    ? t('account.actions.revoking')
                                    : t('account.actions.revoke')
                            }}
                        </button>
                    </li>
                </ul>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Danger zone                                                  -->
        <!-- ============================================================ -->
        <section>
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider
               text-red-600 dark:text-red-400">
                {{ t('account.sections.danger') }}
            </h2>

            <div class="flex flex-col gap-3 sm:flex-row">
                <button type="button" class="inline-flex items-center justify-center gap-2 rounded-lg
                 border border-gray-300 px-4 py-2 text-sm font-medium
                 text-gray-700 transition-colors hover:bg-gray-50
                 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800" @click="logout">
                    {{ t('account.actions.signOut') }}
                </button>
                <button type="button" class="inline-flex items-center justify-center gap-2 rounded-lg
                 border border-red-300 px-4 py-2 text-sm font-medium
                 text-red-600 transition-colors hover:bg-red-50
                 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20" @click="revokeAllSessions">
                    {{ t('account.actions.signOutAll') }}
                </button>
            </div>
        </section>
    </div>
</template>