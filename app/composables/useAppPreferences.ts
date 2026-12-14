interface AuthUser {
    name: string
    pk?: number
    email?: string | null
}

interface AuthUser {
    name: string
    pk?: number
    email?: string | null
    phone?: string | null
}

export const useAppPreferences = () => {
    const colorMode = useColorMode()
    const { locale, locales, setLocale, t } = useI18n()

    // ---------------------------------------------------------------
    // Auth — persisted in a cookie so it survives page refreshes
    // ---------------------------------------------------------------
    const authUser = useCookie<AuthUser | null>('auth_user', {
        default: () => null,
        maxAge: 60 * 60 * 24 * 7, // 7 days
        sameSite: 'lax',
        secure: import.meta.env.PROD,
    })

    // Derived, reactive: update automatically when `authUser` changes
    const isAuthenticated = computed(() => !!authUser.value)
    const user = computed(() => authUser.value)

    const setUser = (data: AuthUser | null) => {
        authUser.value = data
    }

    const logout = () => {
        authUser.value = null
        if (import.meta.client) {
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')
        }
        navigateTo('/login')
    }

    // ---------------------------------------------------------------
    // Direction, font size, theme, locale
    // ---------------------------------------------------------------
    const direction = computed(
        () => locales.value.find(l => l.code === locale.value)?.dir || 'ltr',
    )

    const fontSize = useCookie<'sm' | 'md' | 'lg'>('app-font-size', {
        default: () => 'md',
    })

    const themeOptions = computed(() => [
        { value: 'system', label: t('settings.themeSystem') },
        { value: 'light', label: t('settings.themeLight') },
        { value: 'dark', label: t('settings.themeDark') },
    ])

    const fontSizeOptions = computed(() => [
        { value: 'sm', label: t('settings.fontSmall'), icon: 'A-' },
        { value: 'md', label: t('settings.fontMedium'), icon: 'A' },
        { value: 'lg', label: t('settings.fontLarge'), icon: 'A+' },
    ])

    const localeOptions = computed(() =>
        locales.value.map(loc => ({ value: loc.code, label: loc.name })),
    )

    const setTheme = (theme: 'light' | 'dark' | 'system') => {
        colorMode.preference = theme
    }
    const changeLocale = (code: string) => setLocale(code)
    const setFontSize = (size: 'sm' | 'md' | 'lg') => {
        fontSize.value = size
    }

    if (import.meta.client) {
        watchEffect(() => {
            const html = document.documentElement
            html.classList.remove('font-sm', 'font-md', 'font-lg')
            html.classList.add(`font-${fontSize.value}`)
        })
    }

    return {
        colorMode, locale, direction, fontSize,
        isAuthenticated, user, authUser, setUser,
        themeOptions, fontSizeOptions, localeOptions,
        setTheme, changeLocale, setFontSize, logout, t,
    }
}
