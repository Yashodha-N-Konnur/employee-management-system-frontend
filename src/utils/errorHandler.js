/**
 * Extracts a human-readable error message from an Axios error response.
 * Handles Spring Boot validation error format and generic API errors.
 */
export function getErrorMessage(error) {
  const data = error?.response?.data
  if (!data) return error?.message || 'An unexpected error occurred'

  // Spring Boot validation errors: { errors: { field: "msg" } }
  if (data.errors && typeof data.errors === 'object') {
    const msgs = Object.values(data.errors)
    return msgs.join(', ')
  }

  // ApiResponse { success: false, message: "..." }
  if (data.message) return data.message

  return 'An unexpected error occurred'
}
