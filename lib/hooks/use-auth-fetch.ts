'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import { authFetchJSON } from '@/lib/utils/api'

/**
 * Generic hook that fetches data from one or more authenticated API
 * endpoints and exposes shared loading / error state.
 *
 * `fetcher` receives a convenience `get` function that is pre-bound
 * with the current access token.
 */
export function useAuthFetch<T>(
  fetcher: (get: <R = unknown>(url: string) => Promise<R>) => Promise<T>,
  initialState: T
): { data: T; isLoading: boolean } {
  const { accessToken } = useAuth()
  const [data, setData] = useState<T>(initialState)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        if (!accessToken) return

        const get = <R = unknown>(url: string) =>
          authFetchJSON<R>(url, accessToken)

        setData(await fetcher(get))
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [accessToken]) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, isLoading }
}
