import { useState, useEffect, useCallback } from 'react'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: any[]) => Promise<T | null>
  reset: () => void
}

export function useApi<T = unknown>(
  apiFn: (...args: any[]) => Promise<T>,
  options: { immediate?: boolean; deps?: any[] } = {}
): UseApiReturn<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: options.immediate !== false,
    error: null,
  })

  const execute = useCallback(async (...args: any[]): Promise<T | null> => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const data: T = await apiFn(...args)
      setState({ data, loading: false, error: null })
      return data
    } catch (err: any) {
      const msg =
        err?.message ||
        err?.response?.data?.message ||
        'Something went wrong'
      setState(s => ({ ...s, loading: false, error: msg }))
      return null
    }
  }, [apiFn])

  useEffect(() => {
    if (options.immediate !== false) execute()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, options.deps ?? [])

  const reset = () => setState({ data: null, loading: false, error: null })

  return { ...state, execute, reset }
}
