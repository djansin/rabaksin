/**
 * Auth-only guard.
 *
 * Redirects unauthenticated users to /login. Reads the auth state from
 * the `auth_user` cookie, so it survives page refresh.
 */
export default defineNuxtRouteMiddleware(() => {
    const authUser = useCookie<{ name: string } | null>('auth_user')

    if (!authUser.value) {
        return navigateTo('/login', { replace: true })
    }
})