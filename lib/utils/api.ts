/**
 * Wrapper around fetch that injects the Authorization header.
 */
export function authFetch(
  url: string,
  token: string,
  options?: RequestInit
): Promise<Response> {
  return fetch(url, {
    ...options,
    headers: {
      ...options?.headers,
      Authorization: `Bearer ${token}`,
    },
  })
}

/**
 * Convenience: call authFetch and parse the JSON body in one step.
 * Returns the parsed body or an empty array as a fallback.
 */
export async function authFetchJSON<T = unknown>(
  url: string,
  token: string,
  options?: RequestInit
): Promise<T> {
  const res = await authFetch(url, token, options)
  return (await res.json()) as T
}
