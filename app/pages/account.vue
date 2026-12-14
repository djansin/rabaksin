<!-- app/pages/account.vue -->
<script setup lang="ts">
import { extractErrorMessage, useApi } from '~/composables/useApi'
import { normalizePhone } from '~/composables/usePhoneNormalizer'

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
// Confirmation dialog state
// ---------------------------------------------------------------
interface ConfirmRequest {
    title: string
    message: string
    confirmLabel: string
    cancelLabel: string
    variant: 'danger' | 'primary'
    onConfirm: () => void | Promise<void>
}

const confirmRequest = ref<ConfirmRequest | null>(null)
const confirmLoading = ref(false)

const askConfirm = (request: ConfirmRequest) => {
    confirmRequest.value = request
}

const handleConfirm = async () => {
    if (!confirmRequest.value) return
    confirmLoading.value = true
    try {
        await confirmRequest.value.onConfirm()
    } finally {
        confirmLoading.value = false
        confirmRequest.value = null
    }
}

const handleCancel = () => {
    if (confirmLoading.value) return
    confirmRequest.value = null
}

// ---------------------------------------------------------------
// Refresh user from /auth/me/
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
type EditingField =
    | 'username'
    | 'email'
    | 'phone'
    | 'password'
    | 'removeEmail'
    | 'removePhone'
    | 'deactivate'
    | null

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
// Email change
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
// Email removal
// ---------------------------------------------------------------
const removeEmailCode = ref('')
const removeEmailCodeSent = ref(false)
const isSendingRemoveEmailCode = ref(false)
const isConfirmingRemoveEmail = ref(false)

const startRemoveEmail = () => {
    if (!user.value?.email) {
        showToast(t('account.errors.noContact'), 'error')
        return
    }
    editing.value = 'removeEmail'
    removeEmailCode.value = ''
    removeEmailCodeSent.value = false
    serverError.value = null
}

const requestRemoveEmailCode = async () => {
    serverError.value = null
    if (!user.value?.email) {
        serverError.value = t('account.errors.noContact')
        return
    }
    isSendingRemoveEmailCode.value = true
    try {
        const { error } = await api.post('/auth/me/email/remove/request/', {
            email: user.value.email,
        })
        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }
        removeEmailCodeSent.value = true
        showToast(t('account.email.removeCodeSent', { email: user.value.email }), 'info')
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSendingRemoveEmailCode.value = false
    }
}

const confirmRemoveEmail = async () => {
    serverError.value = null
    if (!removeEmailCode.value.trim()) {
        serverError.value = t('account.errors.codeRequired')
        return
    }
    if (!user.value?.email) {
        serverError.value = t('account.errors.noContact')
        return
    }
    isConfirmingRemoveEmail.value = true
    try {
        const { error } = await api.post('/auth/me/email/remove/', {
            email: user.value.email,
            code: removeEmailCode.value,
        })
        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }
        setUser({ ...user.value!, email: null })
        showToast(t('account.email.removeSuccess'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isConfirmingRemoveEmail.value = false
    }
}

// ---------------------------------------------------------------
// Phone change
// ---------------------------------------------------------------
const newPhone = ref('')
const phoneCode = ref('')
const phoneCodeSent = ref(false)
const isSendingPhoneCode = ref(false)
const isConfirmingPhone = ref(false)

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
// Phone removal
// ---------------------------------------------------------------
const removePhoneCode = ref('')
const removePhoneCodeSent = ref(false)
const isSendingRemovePhoneCode = ref(false)
const isConfirmingRemovePhone = ref(false)

const startRemovePhone = () => {
    if (!user.value?.phone) {
        showToast(t('account.errors.noPhone'), 'error')
        return
    }
    editing.value = 'removePhone'
    removePhoneCode.value = ''
    removePhoneCodeSent.value = false
    serverError.value = null
}

const requestRemovePhoneCode = async () => {
    serverError.value = null
    if (!user.value?.phone) {
        serverError.value = t('account.errors.noPhone')
        return
    }
    isSendingRemovePhoneCode.value = true
    try {
        const { error } = await api.post('/auth/me/phone/remove/request/', {
            phone: user.value.phone,
        })
        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }
        removePhoneCodeSent.value = true
        showToast(t('account.phone.removeCodeSent', { phone: user.value.phone }), 'info')
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isSendingRemovePhoneCode.value = false
    }
}

const confirmRemovePhone = async () => {
    serverError.value = null
    if (!removePhoneCode.value.trim()) {
        serverError.value = t('account.errors.codeRequired')
        return
    }
    if (!user.value?.phone) {
        serverError.value = t('account.errors.noPhone')
        return
    }
    isConfirmingRemovePhone.value = true
    try {
        const { error } = await api.post('/auth/me/phone/remove/', {
            phone: user.value.phone,
            code: removePhoneCode.value,
        })
        if (error) {
            serverError.value = extractErrorMessage(error)
            showToast(serverError.value, 'error')
            return
        }
        setUser({ ...user.value!, phone: null })
        showToast(t('account.phone.removeSuccess'), 'success')
        editing.value = null
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isConfirmingRemovePhone.value = false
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
// Deactivate account
// ---------------------------------------------------------------
const deactivatePassword = ref('')
const deactivateReason = ref('')
const isDeactivating = ref(false)

const startDeactivate = () => {
    editing.value = 'deactivate'
    deactivatePassword.value = ''
    deactivateReason.value = ''
    serverError.value = null
}

const deactivateAccount = () => {
    serverError.value = null
    if (!deactivatePassword.value) {
        serverError.value = t('account.errors.deactivatePasswordRequired')
        return
    }

    askConfirm({
        title: t('account.confirm.deactivate.title'),
        message: t('account.confirm.deactivate.message'),
        confirmLabel: t('account.actions.deactivate'),
        cancelLabel: t('account.actions.cancel'),
        variant: 'danger',
        onConfirm: async () => {
            isDeactivating.value = true
            try {
                const body: Record<string, unknown> = {
                    current_password: deactivatePassword.value,
                }
                if (deactivateReason.value.trim()) {
                    body.reason = deactivateReason.value.trim()
                }
                const { error } = await api.post('/auth/me/deactivate/', body)
                if (error) {
                    serverError.value = extractErrorMessage(error)
                    showToast(serverError.value, 'error')
                    return
                }
                showToast(t('account.deactivate.success'), 'success')
                setTimeout(() => logout(), 800)
            } catch {
                showToast(t('auth.errors.unexpected'), 'error')
            } finally {
                isDeactivating.value = false
            }
        },
    })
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
        sessions.value = data?.data ?? []
    } catch {
        showToast(t('auth.errors.unexpected'), 'error')
    } finally {
        isLoadingSessions.value = false
    }
}

const revokeSession = (jti: string) => {
    askConfirm({
        title: t('account.confirm.revokeSession.title'),
        message: t('account.confirm.revokeSession.message'),
        confirmLabel: t('account.actions.revoke'),
        cancelLabel: t('account.actions.cancel'),
        variant: 'danger',
        onConfirm: async () => {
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
        },
    })
}

const revokeAllSessions = () => {
    askConfirm({
        title: t('account.confirm.signOutAll.title'),
        message: t('account.confirm.signOutAll.message'),
        confirmLabel: t('account.actions.signOutAll'),
        cancelLabel: t('account.actions.cancel'),
        variant: 'danger',
        onConfirm: async () => {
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
        },
    })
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
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {{ t('account.sections.profile') }}
            </h2>

            <div
                class="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
                <!-- Username -->
                <div class="p-6">
                    <div v-if="editing !== 'username'" class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.username') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.name || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <button type="button" class="btn-secondary shrink-0" @click="startEditUsername">
                            {{ t('account.actions.change') }}
                        </button>
                    </div>

                    <form v-else class="space-y-3" @submit.prevent="saveUsername">
                        <div class="flex items-center justify-between">
                            <label for="new-username" class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.username.newUsername') }}
                            </label>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <input id="new-username" v-model="newUsername" type="text" required class="input-field"
                            :placeholder="t('account.username.placeholder')" />
                        <button type="submit" :disabled="isSavingUsername" class="btn-primary">
                            {{ isSavingUsername ? t('account.actions.verifying') : t('account.actions.save') }}
                        </button>
                    </form>
                </div>

                <!-- Email -->
                <div class="p-6">
                    <div v-if="editing !== 'email' && editing !== 'removeEmail'"
                        class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.email') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.email || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <div class="flex shrink-0 gap-2">
                            <button type="button" class="btn-secondary" @click="startEditEmail">
                                {{ t('account.actions.change') }}
                            </button>
                            <button v-if="user?.email" type="button" class="btn-danger-outline"
                                @click="startRemoveEmail">
                                {{ t('account.actions.remove') }}
                            </button>
                        </div>
                    </div>

                    <!-- Change email form -->
                    <div v-if="editing === 'email'" class="space-y-3">
                        <div class="flex items-center justify-between">
                            <label for="new-email" class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.email.newEmail') }}
                            </label>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <input id="new-email" v-model="newEmail" type="email" required class="input-field"
                            :placeholder="t('account.email.placeholder')" />
                        <button v-if="!emailCodeSent" type="button" :disabled="isSendingEmailCode" class="btn-primary"
                            @click="requestEmailCode">
                            {{ isSendingEmailCode ? t('account.actions.sendingCode') : t('account.actions.sendCode') }}
                        </button>
                        <template v-else>
                            <input v-model="emailCode" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6"
                                required autocomplete="one-time-code"
                                class="input-field text-center text-lg tracking-widest"
                                :placeholder="t('account.email.codePlaceholder')" />
                            <button type="button" :disabled="isConfirmingEmail" class="btn-primary"
                                @click="confirmEmailChange">
                                {{ isConfirmingEmail ? t('account.actions.verifying') : t('account.actions.verify') }}
                            </button>
                        </template>
                    </div>

                    <!-- Remove email form -->
                    <div v-if="editing === 'removeEmail'" class="space-y-3">
                        <div class="flex items-center justify-between">
                            <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.email.removeTitle') }}: <strong>{{ user?.email }}</strong>
                            </p>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <button v-if="!removeEmailCodeSent" type="button" :disabled="isSendingRemoveEmailCode"
                            class="btn-danger" @click="requestRemoveEmailCode">
                            {{ isSendingRemoveEmailCode ? t('account.actions.sendingCode') :
                                t('account.actions.sendCode') }}
                        </button>
                        <template v-else>
                            <input v-model="removeEmailCode" type="text" inputmode="numeric" pattern="[0-9]{6}"
                                maxlength="6" required autocomplete="one-time-code"
                                class="input-field text-center text-lg tracking-widest"
                                :placeholder="t('account.email.codePlaceholder')" />
                            <button type="button" :disabled="isConfirmingRemoveEmail" class="btn-danger"
                                @click="confirmRemoveEmail">
                                {{ isConfirmingRemoveEmail ? t('account.actions.verifying') :
                                    t('account.actions.removeEmail') }}
                            </button>
                        </template>
                    </div>
                </div>

                <!-- Phone -->
                <div class="p-6">
                    <div v-if="editing !== 'phone' && editing !== 'removePhone'"
                        class="flex items-start justify-between gap-4">
                        <div class="min-w-0 flex-1">
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {{ t('account.fields.phone') }}
                            </p>
                            <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                                {{ user?.phone || t('account.fields.notSet') }}
                            </p>
                        </div>
                        <div class="flex shrink-0 gap-2">
                            <button type="button" class="btn-secondary" @click="startEditPhone">
                                {{ t('account.actions.change') }}
                            </button>
                            <button v-if="user?.phone" type="button" class="btn-danger-outline"
                                @click="startRemovePhone">
                                {{ t('account.actions.remove') }}
                            </button>
                        </div>
                    </div>

                    <!-- Change phone form -->
                    <div v-if="editing === 'phone'" class="space-y-3">
                        <div class="flex items-center justify-between">
                            <label for="new-phone" class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.phone.newPhone') }}
                            </label>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <input id="new-phone" v-model="newPhone" type="tel" required inputmode="tel" class="input-field"
                            :placeholder="t('account.phone.placeholder')" />
                        <p class="text-xs text-gray-500 dark:text-gray-400">
                            {{ t('account.phone.hint') }}
                        </p>
                        <p v-if="newPhone && phoneValid" class="text-xs text-green-600 dark:text-green-400">
                            {{ normalizedPhone }}
                        </p>
                        <p v-else-if="newPhone && !phoneValid" class="text-xs text-red-600 dark:text-red-400">
                            {{ t('account.errors.phoneInvalid') }}
                        </p>
                        <button v-if="!phoneCodeSent" type="button" :disabled="isSendingPhoneCode || !phoneValid"
                            class="btn-primary" @click="requestPhoneCode">
                            {{ isSendingPhoneCode ? t('account.actions.sendingCode') : t('account.actions.sendCode') }}
                        </button>
                        <template v-else>
                            <input v-model="phoneCode" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6"
                                required autocomplete="one-time-code"
                                class="input-field text-center text-lg tracking-widest"
                                :placeholder="t('account.phone.codePlaceholder')" />
                            <button type="button" :disabled="isConfirmingPhone" class="btn-primary"
                                @click="confirmPhoneChange">
                                {{ isConfirmingPhone ? t('account.actions.verifying') : t('account.actions.verify') }}
                            </button>
                        </template>
                    </div>

                    <!-- Remove phone form -->
                    <div v-if="editing === 'removePhone'" class="space-y-3">
                        <div class="flex items-center justify-between">
                            <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.phone.removeTitle') }}: <strong>{{ user?.phone }}</strong>
                            </p>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <button v-if="!removePhoneCodeSent" type="button" :disabled="isSendingRemovePhoneCode"
                            class="btn-danger" @click="requestRemovePhoneCode">
                            {{ isSendingRemovePhoneCode ? t('account.actions.sendingCode') :
                                t('account.actions.sendCode') }}
                        </button>
                        <template v-else>
                            <input v-model="removePhoneCode" type="text" inputmode="numeric" pattern="[0-9]{6}"
                                maxlength="6" required autocomplete="one-time-code"
                                class="input-field text-center text-lg tracking-widest"
                                :placeholder="t('account.phone.codePlaceholder')" />
                            <button type="button" :disabled="isConfirmingRemovePhone" class="btn-danger"
                                @click="confirmRemovePhone">
                                {{ isConfirmingRemovePhone ? t('account.actions.verifying') :
                                    t('account.actions.removePhone') }}
                            </button>
                        </template>
                    </div>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Security section                                             -->
        <!-- ============================================================ -->
        <section class="mb-8">
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {{ t('account.sections.security') }}
            </h2>

            <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <div v-if="editing !== 'password'">
                    <button type="button" class="btn-secondary inline-flex items-center gap-2"
                        @click="startEditPassword">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            aria-hidden="true">
                            <rect x="3" y="11" width="18" height="11" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke-linecap="round" />
                        </svg>
                        {{ t('account.actions.changePassword') }}
                    </button>
                </div>

                <form v-else class="space-y-3" @submit.prevent="changePassword">
                    <div class="flex items-center justify-between">
                        <h3 class="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.title') }}
                        </h3>
                        <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                            {{ t('account.actions.cancel') }}
                        </button>
                    </div>
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.current') }}
                        </label>
                        <input v-model="currentPassword" type="password" required autocomplete="current-password"
                            class="input-field" :placeholder="t('account.password.currentPlaceholder')" />
                    </div>
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.new') }}
                        </label>
                        <input v-model="newPassword" type="password" required minlength="8" autocomplete="new-password"
                            class="input-field" :placeholder="t('account.password.newPlaceholder')" />
                    </div>
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {{ t('account.password.confirm') }}
                        </label>
                        <input v-model="newPasswordConfirm" type="password" required minlength="8"
                            autocomplete="new-password" class="input-field"
                            :placeholder="t('account.password.confirmPlaceholder')" />
                        <p v-if="newPasswordConfirm && !passwordsMatch"
                            class="mt-1.5 text-xs text-red-600 dark:text-red-400">
                            {{ t('account.errors.passwordMismatch') }}
                        </p>
                    </div>
                    <button type="submit" :disabled="isChangingPassword || !passwordValid" class="btn-primary">
                        {{ isChangingPassword ? t('account.actions.verifying') : t('account.password.submit') }}
                    </button>
                </form>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Sessions section                                             -->
        <!-- ============================================================ -->
        <section class="mb-8">
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {{ t('account.sections.sessions') }}
            </h2>

            <div
                class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                <div v-if="isLoadingSessions" class="p-6 text-center text-sm text-gray-500">...</div>
                <div v-else-if="sessions.length === 0" class="p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    {{ t('account.sessions.empty') }}
                </div>
                <ul v-else class="divide-y divide-gray-200 dark:divide-gray-800">
                    <li v-for="session in sessions" :key="session.jti"
                        class="flex items-center justify-between gap-4 p-4">
                        <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-medium text-gray-900 dark:text-white">{{ session.jti }}</p>
                            <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                {{ t('account.sessions.createdAt') }}: {{ new Date(session.created_at).toLocaleString()
                                }}
                                · {{ t('account.sessions.expiresAt') }}: {{ new
                                    Date(session.expires_at).toLocaleString() }}
                            </p>
                        </div>
                        <button type="button" :disabled="revokingJti === session.jti"
                            class="btn-danger-outline shrink-0 text-xs" @click="revokeSession(session.jti)">
                            {{ revokingJti === session.jti ? t('account.actions.revoking') : t('account.actions.revoke')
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
            <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                {{ t('account.sections.danger') }}
            </h2>

            <div
                class="space-y-4 rounded-2xl border border-red-200 bg-red-50/50 p-6 dark:border-red-900/50 dark:bg-red-900/10">
                <div class="flex flex-col gap-2 sm:flex-row">
                    <button type="button" class="btn-secondary" @click="logout">
                        {{ t('account.actions.signOut') }}
                    </button>
                    <button type="button" class="btn-danger-outline" @click="revokeAllSessions">
                        {{ t('account.actions.signOutAll') }}
                    </button>
                </div>

                <div class="border-t border-red-200 pt-4 dark:border-red-900/50">
                    <div v-if="editing !== 'deactivate'">
                        <button type="button" class="btn-danger-outline" @click="startDeactivate">
                            {{ t('account.actions.deactivate') }}
                        </button>
                    </div>

                    <form v-else class="space-y-3" @submit.prevent="deactivateAccount">
                        <div class="flex items-center justify-between">
                            <h3 class="text-sm font-medium text-red-700 dark:text-red-400">
                                {{ t('account.deactivate.title') }}
                            </h3>
                            <button type="button" class="btn-secondary text-xs" @click="cancelEdit">
                                {{ t('account.actions.cancel') }}
                            </button>
                        </div>
                        <p class="text-sm text-red-700 dark:text-red-400">
                            {{ t('account.deactivate.description') }}
                        </p>
                        <div>
                            <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.deactivate.password') }}
                            </label>
                            <input v-model="deactivatePassword" type="password" required autocomplete="current-password"
                                class="input-field" :placeholder="t('account.deactivate.passwordPlaceholder')" />
                        </div>
                        <div>
                            <label class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {{ t('account.deactivate.reason') }}
                            </label>
                            <textarea v-model="deactivateReason" rows="2" class="input-field"
                                :placeholder="t('account.deactivate.reasonPlaceholder')" />
                        </div>
                        <button type="submit" :disabled="isDeactivating" class="btn-danger">
                            {{ isDeactivating ? t('account.actions.deactivating') : t('account.actions.deactivate') }}
                        </button>
                    </form>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Confirmation dialog                                          -->
        <!-- ============================================================ -->
        <AppConfirmDialog :open="!!confirmRequest" :title="confirmRequest?.title ?? ''"
            :message="confirmRequest?.message ?? ''" :confirm-label="confirmRequest?.confirmLabel"
            :cancel-label="confirmRequest?.cancelLabel" :variant="confirmRequest?.variant ?? 'primary'"
            :loading="confirmLoading" @confirm="handleConfirm" @cancel="handleCancel" />
    </div>
</template>