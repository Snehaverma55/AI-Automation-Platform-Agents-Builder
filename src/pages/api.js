const apiUrl = import.meta.env.VITE_API_URL || 'https://automate-ai-backend-nonw.onrender.com'

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...requestOptions } = options
  const response = await fetch(`${apiUrl}${path}`, {
    ...requestOptions,
    credentials: 'include',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const responseText = await response.text()
  let data

  try {
    data = responseText ? JSON.parse(responseText) : {}
  } catch {
    throw new Error(
      `API returned an invalid response (${response.status}). Expected JSON from ${apiUrl}${path}.`,
    )
  }

  if (!response.ok) {
    const error = new Error(
      data.message || `API request failed (${response.status}).`,
    )
    error.status = response.status
    throw error
  }

  return data
}