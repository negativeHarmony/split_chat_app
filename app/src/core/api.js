import axios from 'axios'
import { refreshTokens, isTokenExpired } from './cognito'
import useGlobal from './global'

//export const baseURL = 'split-env.eba-p3ysmmse.us-east-1.elasticbeanstalk.com'
export const baseURL = '192.168.8.24:8000'
const api = axios.create({
    baseURL: `http://${baseURL}`,
    headers: {
        'Content-Type': 'application/json',
    },
})

// ─────────────────────────────────────────────
// Request Interceptor
// ─────────────────────────────────────────────
// Attaches the Cognito access token as a Bearer token to every request.
// If the access token is expired, it refreshes it first using the
// refresh token — transparently, without interrupting the user.

api.interceptors.request.use(
    async (config) => {
        let tokens = useGlobal.getState().tokens

        if (!tokens?.accessToken) {
            return config // No tokens yet (unauthenticated request)
        }

        // If the access token is expired (or within 60s of expiring),
        // refresh it before sending the request
        if (isTokenExpired(tokens.accessToken, 60)) {
            console.log('=== Access token expired — refreshing... ===')

            if (!tokens.refreshToken) {
                // No refresh token — force logout
                console.log('=== No refresh token — logging out ===')
                useGlobal.getState().logout()
                return Promise.reject(new Error('No refresh token available'))
            }

            try {
                const data = await refreshTokens(tokens.refreshToken)
                const newTokens = {
                    accessToken: data.access_token,
                    idToken: data.id_token,
                    refreshToken: tokens.refreshToken, // Cognito keeps the same refresh token
                }
                useGlobal.getState().updateTokens(newTokens)
                tokens = newTokens
            } catch (error) {
                console.log('=== Token refresh failed — logging out ===')
                console.log('Error:', error.message)
                useGlobal.getState().logout()
                return Promise.reject(error)
            }
        }

        // Attach the (possibly refreshed) access token
        config.headers.Authorization = `Bearer ${tokens.accessToken}`
        return config
    },
    (error) => Promise.reject(error)
)

// ─────────────────────────────────────────────
// Response Interceptor
// ─────────────────────────────────────────────
// Handles 401 responses by attempting a token refresh and retrying
// the original request. If the refresh also fails (expired refresh
// token), the user is logged out.

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        // Only attempt refresh once per request (prevent infinite loops)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            const tokens = useGlobal.getState().tokens

            if (tokens?.refreshToken) {
                try {
                    const data = await refreshTokens(tokens.refreshToken)
                    const newTokens = {
                        accessToken: data.access_token,
                        idToken: data.id_token,
                        refreshToken: tokens.refreshToken,
                    }
                    useGlobal.getState().updateTokens(newTokens)

                    // Retry the original request with the new token
                    originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`
                    return api(originalRequest)
                } catch (refreshError) {
                    // Refresh token is expired — full logout
                    console.log('=== Refresh token expired — logging out ===')
                    useGlobal.getState().logout()
                    return Promise.reject(refreshError)
                }
            }

            // No refresh token available — logout
            useGlobal.getState().logout()
        }

        return Promise.reject(error)
    }
)

export default api
