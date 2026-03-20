// app/composables/useAuth.js
export const useAuth = () => {
  const user = useState('user', () => null)
  const token = useCookie('strapi_jwt', { maxAge: 60 * 60 * 24 * 7 }) 
  const config = useRuntimeConfig()

  const fetchUser = async () => {
    // SECURITY FIX: Make sure the token is actually a valid string, not "null" or "undefined"
    if (!token.value || token.value === 'null' || token.value === 'undefined') {
      token.value = null
      user.value = null
      return
    }

    try {
      const response = await $fetch(`${config.public.strapiUrl}/api/users/me`, {
        headers: { 
          Authorization: `Bearer ${token.value}` 
        }
      })
      user.value = response
    } catch (error) {
      console.error("Auth fetch failed:", error.data || error)
      // If the token is rejected by Strapi, destroy it immediately
      token.value = null
      user.value = null
    }
  }

  const login = async (identifier, password) => {
    try {
      const response = await $fetch(`${config.public.strapiUrl}/api/auth/local`, {
        method: 'POST',
        body: { identifier, password }
      })
      token.value = response.jwt
      user.value = response.user
      return { success: true }
    } catch (error) {
      return { success: false, message: error.data?.error?.message || 'Login failed' }
    }
  }

  const loginWithGoogle = () => {
    window.location.href = `${config.public.strapiUrl}/api/connect/google`
  }

  const logout = () => {
    token.value = null
    user.value = null
    navigateTo('/login')
  }

  return { user, token, fetchUser, login, logout, loginWithGoogle }
}