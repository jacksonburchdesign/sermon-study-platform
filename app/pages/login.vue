<script setup>
import { ref } from 'vue'

const { login, loginWithGoogle, user } = useAuth()
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

// If they are already logged in, boot them back to the homepage
onMounted(() => {
  if (user.value) navigateTo('/')
})

const handleEmailLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''
  
  const result = await login(email.value, password.value)
  
  if (result.success) {
    navigateTo('/')
  } else {
    errorMessage.value = result.message
  }
  isLoading.value = false
}
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-xl border border-stone-200/50">
      
      <div>
        <h2 class="text-center text-3xl font-extrabold text-stone-900 tracking-tight">Welcome back</h2>
        <p class="mt-2 text-center text-sm text-stone-500">Sign in to sync your study progress.</p>
      </div>

      <button 
        @click="loginWithGoogle"
        class="w-full flex items-center justify-center gap-3 px-4 py-3 border border-stone-300 shadow-sm text-sm font-bold rounded-md text-stone-700 bg-white hover:bg-stone-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-900"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
        Continue with Google
      </button>

      <div class="relative">
        <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-stone-200"></div></div>
        <div class="relative flex justify-center text-sm"><span class="px-2 bg-white text-stone-500">Or continue with email</span></div>
      </div>

      <form class="space-y-6" @submit.prevent="handleEmailLogin">
        <div v-if="errorMessage" class="p-3 bg-red-50 text-red-700 text-sm font-semibold rounded-md border border-red-200">
          {{ errorMessage }}
        </div>
        
        <div class="space-y-4">
          <div>
            <label for="email" class="sr-only">Email address</label>
            <input id="email" v-model="email" type="email" required class="appearance-none relative block w-full px-3 py-3 border border-stone-300 placeholder-stone-400 text-stone-900 rounded-md focus:outline-none focus:ring-stone-900 focus:border-stone-900 focus:z-10 sm:text-sm" placeholder="Email address">
          </div>
          <div>
            <label for="password" class="sr-only">Password</label>
            <input id="password" v-model="password" type="password" required class="appearance-none relative block w-full px-3 py-3 border border-stone-300 placeholder-stone-400 text-stone-900 rounded-md focus:outline-none focus:ring-stone-900 focus:border-stone-900 focus:z-10 sm:text-sm" placeholder="Password">
          </div>
        </div>

        <button type="submit" :disabled="isLoading" class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-md text-white bg-stone-900 hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-900 transition-colors disabled:opacity-70">
          <span v-if="isLoading">Signing in...</span>
          <span v-else>Sign In</span>
        </button>
      </form>
      
    </div>
  </div>
</template>