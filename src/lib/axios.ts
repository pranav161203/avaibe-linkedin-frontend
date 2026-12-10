import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { ApiError } from './api-error'
import API_ENDPOINTS from './api-config'

export const BASE_URL = '/api/v1'

export const axiosAuth = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
})

axiosAuth.interceptors.request.use((config) => {
  if (config.params) {
    config.params = Object.fromEntries(Object.entries(config.params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  }
  return config
})

/** Pages that work without being signed in: never bounce them to sign-in */
const PUBLIC_PATHS = ['/signin', '/signup', '/verify-email', '/forgot-password', '/reset-password']

export const redirectToLogin = () => {
  const path = window.location.pathname
  if (!PUBLIC_PATHS.includes(path)) window.location.href = '/signin'
}

/** Renew the access token with the refresh-token cookie. Calls that arrive together share one request,
 * because each refresh token works once. Resolves false when the session has ended. */
let refreshing: Promise<boolean> | null = null
export function tryRefresh(): Promise<boolean> {
  refreshing ??= axiosAuth
    .post(API_ENDPOINTS.AUTH.POST_REFRESH)
    .then(
      () => true,
      () => false,
    )
    .finally(() => setTimeout(() => (refreshing = null), 0))
  return refreshing
}

axiosAuth.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ detail?: unknown }>) => {
    const status = error.response?.status ?? 0
    const config = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
    // An expired access token: renew it once, then repeat the call as if nothing happened
    if (status === 401 && config && !config.url?.startsWith('/auth/') && !config._retried) {
      config._retried = true
      if (await tryRefresh()) return axiosAuth(config)
      redirectToLogin()
    }
    const detail = error.response?.data?.detail
    // Field checks come back as a list ([{ loc, msg }]): show the first one as a sentence
    const first = Array.isArray(detail) ? (detail[0] as { msg?: unknown } | undefined) : undefined
    const message =
      typeof detail === 'string'
        ? detail
        : typeof first?.msg === 'string'
          ? first.msg.replace(/^Value error, /, '')
          : detail
            ? JSON.stringify(detail)
            : error.response?.statusText || error.message
    return Promise.reject(new ApiError(status, message))
  },
)
