export default defineNuxtPlugin(async () => {
    const authUser = useCookie<{ name: string } | null>('auth_user')
    const config = useRuntimeConfig()

    if (!authUser.value) return

    const access = localStorage.getItem('access_token')
    if (access) {
        // Access token exists — assume still valid (or let the first 401 trigger refresh)
        return
    }

    // Access missing but user cookie exists → try refresh
    const refresh = localStorage.getItem('refresh_token')
    if (!refresh) {
        authUser.value = null
        return
    }

    try {
        const res = await $fetch<{
            data: { access: string; refresh: string }
        }>(`${config.public.apiBase}/auth/refresh/`, {
            method: 'POST',
            body: { refresh_token: refresh },
        })

        if (res?.data?.access) {
            localStorage.setItem('access_token', res.data.access)
            localStorage.setItem('refresh_token', res.data.refresh ?? refresh)
        } else {
            authUser.value = null
        }
    } catch {
        authUser.value = null
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
    }
})
