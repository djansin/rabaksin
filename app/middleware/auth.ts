/**
 * Guest-only guard.
 *
 * Prevents an already-authenticated user from reaching the login page.
 * Reads the auth state directly from the `auth_user` cookie — not from
 * `useState`, which does not survive a page refresh.
 */
export default defineNuxtRouteMiddleware(() => {
    const authUser = useCookie<{ name: string } | null>('auth_user')

    if (!authUser.value) {
        return // Not logged in — allow access to /login
    }

    // Already logged in — bounce back
    const router = useRouter()
    const previousRoute = router.options.history.state.back

    return navigateTo(previousRoute || '/dashboard', { replace: true })
})