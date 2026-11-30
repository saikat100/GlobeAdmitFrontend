import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios'

// ─── Error Type ───────────────────────────────────────────────────────────────

export interface AppError {
  message: string
  status: number
  errors?: unknown[]
}

// ─── Token Storage Keys ───────────────────────────────────────────────────────

const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'

// ─── Axios Instance ───────────────────────────────────────────────────────────

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL as string,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// ─── Request Interceptor ──────────────────────────────────────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY)
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => Promise.reject(error),
)

// ─── Refresh Token State ──────────────────────────────────────────────────────

let isRefreshing = false
let failedRequestQueue: Array<{
  resolve: (token: string) => void
  reject: (error: AppError) => void
}> = []

function processQueue(error: AppError | null, token: string | null = null): void {
  failedRequestQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else if (token) {
      resolve(token)
    }
  })
  failedRequestQueue = []
}

// ─── Response Interceptor ─────────────────────────────────────────────────────

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<{ message?: string; errors?: unknown[] }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    // A 401 from these endpoints means "bad credentials", not "expired
    // session" — they're unauthenticated requests, so the refresh/redirect
    // flow below doesn't apply (it would otherwise hard-redirect the login
    // page to itself on every failed login attempt).
    const url = originalRequest.url ?? ''
    const isPublicAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh')

    if (error.response?.status === 401 && !originalRequest._retry && !isPublicAuthEndpoint) {
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)

      if (!refreshToken) {
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
        window.location.href = '/login'
        return Promise.reject(buildAppError(error))
      }

      if (isRefreshing) {
        return new Promise<AxiosResponse>((resolve, reject) => {
          failedRequestQueue.push({
            resolve: (token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`
              }
              resolve(apiClient(originalRequest))
            },
            reject,
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const response = await axios.post<{
          success: boolean
          data?: { accessToken: string }
        }>(
          `${import.meta.env.VITE_API_URL as string}/auth/refresh`,
          { refreshToken },
          { headers: { 'Content-Type': 'application/json' } },
        )

        const newToken = response.data.data?.accessToken
        if (!newToken) throw new Error('No access token returned from refresh')

        localStorage.setItem(ACCESS_TOKEN_KEY, newToken)

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }

        processQueue(null, newToken)
        return apiClient(originalRequest)
      } catch (refreshError) {
        const appErr = buildAppError(refreshError as AxiosError<{ message?: string; errors?: unknown[] }>)
        processQueue(appErr, null)
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
        window.location.href = '/login'
        return Promise.reject(appErr)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(buildAppError(error))
  },
)

// ─── Error Normalizer ─────────────────────────────────────────────────────────

function buildAppError(
  error: AxiosError<{ message?: string; errors?: unknown[] }>,
): AppError {
  const status = error.response?.status ?? 0
  const message =
    error.response?.data?.message ??
    error.message ??
    'An unexpected error occurred'
  const errors = error.response?.data?.errors

  return { message, status, ...(errors ? { errors } : {}) }
}

export default apiClient
