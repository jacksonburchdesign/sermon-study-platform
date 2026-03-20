<script setup>
import { onMounted, ref } from 'vue'

const route = useRoute()
const { token, user } = useAuth()
const config = useRuntimeConfig()
const errorMsg = ref('')

onMounted(async () => {
  if (route.query.access_token) {
    try {
      // 1. Take the Google token from the URL and trade it with Strapi
      const response = await $fetch(`${config.public.strapiUrl}/api/auth/google/callback?access_token=${route.query.access_token}`)
      
      // 2. Strapi verifies the Google token and returns its own JWT and the User profile
      token.value = response.jwt
      user.value = response.user
      
      // 3. Success! Send them to the homepage
      navigateTo('/')
    } catch (error) {
      console.error("OAuth Handshake Failed:", error)
      errorMsg.value = "Failed to secure session with the server."
      setTimeout(() => navigateTo('/login'), 3000)
    }
  } else {
    // No token in the URL, send back to login
    navigateTo('/login')
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] flex flex-col justify-center items-center">
    <div v-if="!errorMsg" class="flex flex-col items-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900 mb-4"></div>
      <h2 class="text-xl font-bold text-stone-900 tracking-tight">Authenticating...</h2>
      <p class="text-stone-500 mt-2">Securing your session.</p>
    </div>
    <div v-else class="text-center">
      <div class="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </div>
      <h2 class="text-xl font-bold text-stone-900 tracking-tight">{{ errorMsg }}</h2>
      <p class="text-stone-500 mt-2">Redirecting back to login...</p>
    </div>
  </div>
</template>