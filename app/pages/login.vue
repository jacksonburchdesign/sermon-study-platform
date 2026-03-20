<script setup>
import { ref } from 'vue'

const { token, user } = useAuth()
const config = useRuntimeConfig()

const email = ref('')
const password = ref('')
const errorMsg = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  errorMsg.value = ''
  isLoading.value = true

  try {
    const response = await $fetch(`${config.public.strapiUrl}/api/auth/local`, {
      method: 'POST',
      body: {
        identifier: email.value,
        password: password.value,
      }
    })

    // Save the token and user data
    token.value = response.jwt
    user.value = response.user

    // THE FIX: Use Nuxt's internal router to smoothly transition 
    // to the homepage WITHOUT wiping the browser's memory!
    await navigateTo('/')
    
  } catch (error) {
    console.error("Login failed:", error)
    errorMsg.value = "Invalid email or password. Please try again."
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="flex justify-center mb-6">
        <div class="bg-stone-900 text-white p-2 rounded-lg">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
        </div>
      </div>
      <h2 class="text-center text-3xl font-extrabold text-stone-900 tracking-tight">Welcome back</h2>
      <p class="mt-2 text-center text-sm text-stone-500">Sign in to sync your study progress.</p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow-xl shadow-stone-200/50 sm:rounded-2xl sm:px-10 border border-stone-200">
        
        <form class="space-y-6" @submit.prevent="handleLogin">
          
          <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-600 text-sm font-bold p-3 rounded-md text-center">
            {{ errorMsg }}
          </div>

          <div>
            <label for="email" class="sr-only">Email address</label>
            <input 
              id="email" 
              v-model="email"
              type="email" 
              required 
              placeholder="Email address"
              class="appearance-none block w-full px-4 py-3 border border-stone-300 rounded-md shadow-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900 sm:text-sm transition-colors"
            >
          </div>

          <div>
            <label for="password" class="sr-only">Password</label>
            <input 
              id="password" 
              v-model="password"
              type="password" 
              required 
              placeholder="Password"
              class="appearance-none block w-full px-4 py-3 border border-stone-300 rounded-md shadow-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900 sm:text-sm transition-colors"
            >
          </div>

          <div>
            <button 
              type="submit" 
              :disabled="isLoading"
              class="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-stone-900 hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-900 transition-colors disabled:opacity-50"
            >
              <span v-if="isLoading" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Signing In...
              </span>
              <span v-else>Sign In</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  </div>
</template>