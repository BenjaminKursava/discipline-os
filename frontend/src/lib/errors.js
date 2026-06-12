/**
 * Normalize an Axios error from the Laravel API into a friendly message
 * and a field->message map (from 422 validation responses).
 */
export function parseApiError(error) {
  const res = error?.response
  if (!res) {
    return { message: 'Network error — is the API running?', errors: {} }
  }

  const data = res.data || {}
  const errors = {}
  if (data.errors && typeof data.errors === 'object') {
    for (const [field, messages] of Object.entries(data.errors)) {
      errors[field] = Array.isArray(messages) ? messages[0] : String(messages)
    }
  }

  const message =
    data.message ||
    (res.status === 401 ? 'Unauthorized' : 'Something went wrong.')

  return { message, errors }
}

/** Apply field errors from parseApiError onto a react-hook-form instance. */
export function applyFieldErrors(setError, errors) {
  for (const [field, message] of Object.entries(errors)) {
    setError(field, { type: 'server', message })
  }
}
