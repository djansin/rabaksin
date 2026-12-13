export const useAppPreferences = () => {
    const colorMode = useColorMode()
    const { locale, locales, setLocale, t } = useI18n()

    const direction = computed(
        () => locales.value.find(l => l.code === locale.value)?.dir || 'ltr'
    )

    const fontSize = useCookie<'sm' | 'md' | 'lg'>('app-font-size', {
        default: () => 'md',
    })

    const isAuthenticated = useState('isAuthenticated', () => false)
    const user = useState<{ name: string } | null>('user', () => null)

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
        locales.value.map(loc => ({ value: loc.code, label: loc.name }))
    )

    const setTheme = (theme: 'light' | 'dark' | 'system') => {
        colorMode.preference = theme
    }
    const changeLocale = (code: string) => setLocale(code)
    const setFontSize = (size: 'sm' | 'md' | 'lg') => {
        fontSize.value = size
    }
    const logout = () => {
        isAuthenticated.value = false
        user.value = null
        navigateTo('/login')
    }

    // Update the font size class on the HTML element when the font size changes
    if (import.meta.client) {
        watchEffect(() => {
            const html = document.documentElement
            html.classList.remove('font-sm', 'font-md', 'font-lg')
            html.classList.add(`font-${fontSize.value}`)
        })
    }

    return {
        colorMode, locale, direction, fontSize,
        isAuthenticated, user,
        themeOptions, fontSizeOptions, localeOptions,
        setTheme, changeLocale, setFontSize, logout, t,
    }
}