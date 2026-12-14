import type { FetchError } from 'ofetch'

// ---------------------------------------------------------------------------
// Error envelope shape (mirrors kasejyan's exception handler)
// ---------------------------------------------------------------------------
interface ApiErrorEnvelope {
    code?: string
    http_status?: number
    message?: string
    detail?: {
        field_errors?: Record<string, string[]>
        non_field_errors?: string[]
    }
}

/**
 * Extract a user-facing message from a kasejyan error envelope.
 *
 * Priority:
 *   1. Network / CORS failure (no HTTP response) — a clear,
 *      actionable message instead of "Request failed (undefined)".
 *   2. detail.non_field_errors[0] — e.g. "Invalid login credentials".
 *   3. First entry of detail.field_errors — e.g. { password: ["Required"] }.
 *   4. Top-level `message`.
 *   5. HTTP status text.
 */
export const extractErrorMessage = (error: FetchError): string => {
    // Network error (CORS, server unreachable, DNS) — statusCode is undefined
    if (error.statusCode === undefined) {
        const msg = (error.message || '').toLowerCase()
        if (msg.includes('fetch') || msg.includes('network') || msg.includes('cors')) {
            return 'Network error. Please check your connection and try again.'
        }
        return error.message || 'Network error. Please try again.'
    }

    const body = error.data as ApiErrorEnvelope | undefined

    if (body?.detail?.non_field_errors?.length) {
        return body.detail.non_field_errors[0]
    }
    if (body?.detail?.field_errors) {
        const first = Object.values(body.detail.field_errors).flat()[0]
        if (first) return first
    }
    if (body?.message) return body.message

    return error.statusMessage || `Request failed (${error.statusCode})`
}

// ---------------------------------------------------------------------------
// Token storage helpers
// ---------------------------------------------------------------------------
const ACCESS_KEY = 'access_token'
const REFRESH_KEY = 'refresh_token'

const getAccessToken = (): string | null => {
    if (!import.meta.client) return null
    return localStorage.getItem(ACCESS_KEY)
}

const getRefreshToken = (): string | null => {
    if (!import.meta.client) return null
    return localStorage.getItem(REFRESH_KEY)
}

const setTokens = (access: string, refresh: string) => {
    if (!import.meta.client) return
    localStorage.setItem(ACCESS_KEY, access)
    localStorage.setItem(REFRESH_KEY, refresh)
}

const clearTokens = () => {
    if (!import.meta.client) return
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
}

/** Public helper for callers that receive fresh tokens (e.g. login). */
export const saveTokens = (access: string, refresh: string) => {
    setTokens(access, refresh)
}

// ---------------------------------------------------------------------------
// Refresh-token queue
// ---------------------------------------------------------------------------
// When multiple requests hit 401 simultaneously, only the first should
// trigger a refresh. The rest wait on `refreshPromise`.
// ---------------------------------------------------------------------------
let refreshPromise: Promise<boolean> | null = null

const refreshAccessToken = async (baseURL: string): Promise<boolean> => {
    const refresh = getRefreshToken()
    if (!refresh) return false

    try {
        const res = await $fetch<{
            data: { access: string; refresh: string }
        }>(`${baseURL}/auth/refresh/`, {
            method: 'POST',
            body: { refresh_token: refresh },
        })

        if (res?.data?.access) {
            // The backend rotates refresh tokens (ROTATE_REFRESH_TOKENS = True),
            // so persist the new refresh token if one is returned.
            setTokens(res.data.access, res.data.refresh ?? refresh)
            return true
        }
        return false
    } catch {
        clearTokens()
        return false
    }
}

// ---------------------------------------------------------------------------
// Core fetch with auth + automatic refresh
// ---------------------------------------------------------------------------
async function authorizedFetch<T>(
    baseURL: string,
    path: string,
    options: {
        method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
        body?: Record<string, unknown>
    } = {},
): Promise<{ data: T | null; error: FetchError | null }> {
    const url = `${baseURL}${path}`
    const method = options.method ?? 'GET'

    const buildHeaders = (): Record<string, string> => {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        }
        const token = getAccessToken()
        if (token) headers.Authorization = `Bearer ${token}`
        return headers
    }

    const attempt = () =>
        $fetch<T>(url, {
            method,
            body: options.body,
            headers: buildHeaders(),
        })

    try {
        const data = await attempt()
        return { data, error: null }
    } catch (err) {
        const error = err as FetchError

        // Only 401 triggers a refresh attempt. Network errors (statusCode
        // undefined) and other HTTP errors pass through untouched.
        if (error.statusCode !== 401) {
            return { data: null, error }
        }

        // De-duplicate concurrent refreshes
        if (!refreshPromise) {
            refreshPromise = refreshAccessToken(baseURL).finally(() => {
                refreshPromise = null
            })
        }

        const refreshed = await refreshPromise

        if (!refreshed) {
            // Refresh failed — log out and redirect to /login
            if (import.meta.client) {
                const authUser = useCookie<{ name: string } | null>('auth_user')
                authUser.value = null
                clearTokens()
                await navigateTo('/login', { replace: true })
            }
            return { data: null, error }
        }

        // Retry the original request with the new token
        try {
            const data = await attempt()
            return { data, error: null }
        } catch (retryErr) {
            return { data: null, error: retryErr as FetchError }
        }
    }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export const useApi = () => {
    const config = useRuntimeConfig()
    const baseURL = config.public.apiBase

    const post = <T = unknown>(path: string, body: Record<string, unknown>) =>
        authorizedFetch<T>(baseURL, path, { method: 'POST', body })

    const get = <T = unknown>(path: string) =>
        authorizedFetch<T>(baseURL, path, { method: 'GET' })

    const patch = <T = unknown>(path: string, body: Record<string, unknown>) =>
        authorizedFetch<T>(baseURL, path, { method: 'PATCH', body })

    const del = <T = unknown>(path: string) =>
        authorizedFetch<T>(baseURL, path, { method: 'DELETE' })

    return { post, get, patch, delete: del, baseURL }
}
