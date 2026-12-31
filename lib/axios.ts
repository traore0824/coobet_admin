import axios from "axios"
import { CONFIG } from "@/lib/config"
import { toast } from "react-hot-toast"
import { messageChamp } from "@/lib/message-champ"

// Global flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false
let failedQueue: any[] = []

const api = axios.create({
    baseURL: CONFIG.BASE_URL,
    timeout: 60000
})

// Detect if a message from API is in French
function detectLang(text: string): "fr" | "en" {
    const frenchWords = ["le", "la", "une", "pas", "de", "pour", "avec", "et", "sur"]
    const lower = text?.toLowerCase() || ""
    const score = frenchWords.filter((w) => lower.includes(w)).length
    return score > 2 ? "fr" : "en"
}

api.interceptors.request.use((config) => {
    // Don't add token to login/auth endpoints or password-reset endpoints
    const isAuthEndpoint = config.url?.includes('auth/login') || config.url?.includes('auth/refresh') || config.url?.includes('auth/password-reset')

    if (!isAuthEndpoint) {
        const token = localStorage.getItem("access_token")
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
    }

    return config
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config

        // 🔁 Handle token refresh for 401 errors
        if (error.response?.status === 401 && !original._retry) {

            // If already refreshing, queue this request
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject })
                }).then(() => {
                    return api(original)
                }).catch(err => {
                    return Promise.reject(err)
                })
            }

            original._retry = true
            isRefreshing = true

            const errorMessage = error.response?.data?.details || error.response?.data?.detail || error.response?.data?.error || error.response?.data?.message || ""

            // For 401 errors, we should always attempt refresh regardless of error message

            const refresh = localStorage.getItem("refresh_token")

            if (!refresh) {
                // No refresh token, clear everything and redirect
                localStorage.clear()
                document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                window.location.href = "/login"
                return Promise.reject(new Error("No refresh token available"))
            }


            return axios.post(`${CONFIG.BASE_URL}auth/refresh`, { refresh })
                .then(response => {
                    const newToken = response.data.access || response.data.token

                    if (!newToken) {
                        throw new Error("No access token in refresh response")
                    }


                    // Update both localStorage and cookies
                    localStorage.setItem("access_token", newToken)
                    const isProduction = process.env.NODE_ENV === 'production'
                    const cookieOptions = isProduction
                        ? 'path=/; max-age=604800; secure; samesite=strict'
                        : 'path=/; max-age=604800; samesite=strict'
                    document.cookie = `access_token=${newToken}; ${cookieOptions}`

                    // Update authorization header for future requests
                    api.defaults.headers.Authorization = `Bearer ${newToken}`

                    // Process queued requests
                    failedQueue.forEach(({ resolve }) => {
                        resolve()
                    })
                    failedQueue = []
                    isRefreshing = false

                    // Retry the original request
                    original.headers.Authorization = `Bearer ${newToken}`
                    return api(original)
                })
                .catch(refreshError => {


                    // Reject all queued requests
                    failedQueue.forEach(({ reject }) => {
                        reject(refreshError)
                    })
                    failedQueue = []

                    // Token refresh failed - clear tokens and redirect to login
                    localStorage.clear()
                    document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                    document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                    isRefreshing = false
                    window.location.href = "/login"
                    return Promise.reject(refreshError)
                })
        }

        // 🔐 2FA admin : activation obligatoire ou reconnexion avec le code
        const totpCode = error.response?.data?.code || error.response?.data?.detail?.code
        if (
            error.response?.status === 403 &&
            (totpCode === "totp_setup_required" || totpCode === "password_change_required")
        ) {
            if (window.location.pathname !== "/two-factor") window.location.href = "/two-factor"
            return Promise.reject(error)
        }
        if (error.response?.status === 403 && totpCode === "totp_login_required") {
            localStorage.clear()
            document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
            document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
            window.location.href = "/login"
            return Promise.reject(error)
        }

        // 🚫 Handle permission errors (403) - logout immediately
        if (error.response?.status === 403) {
            const errorMessage = error.response?.data?.details || error.response?.data?.detail || error.response?.data?.error || ""
            const isPermissionError =
                errorMessage.includes("You do not have permission to perform this action") ||
                errorMessage.includes("Permission denied") ||
                errorMessage.includes("Forbidden")

            if (isPermissionError) {
                // Clear all auth data and redirect to login
                localStorage.clear()
                document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
                window.location.href = "/login"
                return Promise.reject(error)
            }
        }

        // 🌐 Handle network errors (no response from server)
        if (!error.response) {
            const userLang = navigator.language.startsWith("fr") ? "fr" : "en"
            const networkErrorMsg = userLang === "fr"
                ? "Erreur de connexion. Vérifiez votre connexion internet et réessayez."
                : "Connection error. Check your internet connection and try again."

            toast.error(networkErrorMsg, {
                style: {
                    direction: "ltr",
                    fontFamily: "sans-serif",
                },
            })
            return Promise.reject(error)
        }

        // 🚫 Handle 404 Not Found errors
        if (error.response?.status === 404) {
            const notFoundMsg = "Page ou ressource non trouvée. Vérifiez l'URL et réessayez."
            toast.error(notFoundMsg, {
                style: {
                    direction: "ltr",
                    fontFamily: "sans-serif",
                },
            })
            return Promise.reject(error)
        }

        // 💥 Handle 500+ Server errors
        if (error.response?.status >= 500) {
            const serverErrorMsg = "Erreur serveur interne. Le problème a été signalé, veuillez réessayer plus tard."
            toast.error(serverErrorMsg, {
                style: {
                    direction: "ltr",
                    fontFamily: "sans-serif",
                },
            })
            return Promise.reject(error)
        }

        // 🌍 Smart language-aware error display
        const userLang = navigator.language.startsWith("fr") ? "fr" : "en"
        const fallback =
            userLang === "fr"
                ? "Une erreur est survenue. Veuillez réessayer."
                : "An unexpected error occurred. Please try again."

        const backendMsg =
            error.response?.data?.detail ||
            error.response?.data?.details ||
            error.response?.data?.error ||
            error.response?.data?.message ||
            (typeof error.response?.data === "string" ? error.response.data : messageChamp(error.response?.data) || fallback)

        const backendLang = detectLang(backendMsg)

        // Étape 2FA de la connexion : affichée par la page de login, pas en toast.
        if (error.response?.data?.code === "totp_required") {
            return Promise.reject(error)
        }

        // Don't show toast for authentication errors that are being handled
        if (error.response?.status !== 401 || !original._retry) {
            toast.error(backendMsg, {
                style: {
                    direction: "ltr",
                    fontFamily: "sans-serif",
                },
            })
        }

        return Promise.reject(error)
    },
)

export default api
