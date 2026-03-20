<script setup>
import { onMounted, ref } from 'vue'

const { token, user } = useAuth() 
const config = useRuntimeConfig()
const errorMsg = ref('')

onMounted(async () => {
  // 1. Grab the literal string from the browser's address bar
  const currentUrl = window.location.href;

  // 2. Check if Google's tokens are present
  if (currentUrl.includes('id_token=') || currentUrl.includes('access_token=')) {
    
    // 3. Extract everything exactly as it appears after the '?'
    const queryIndex = currentUrl.indexOf('?');
    const rawParams = currentUrl.substring(queryIndex + 1);

    try {
      // 4. Send the raw payload to Strapi for the trade
      const response = await $fetch(`${config.public.strapiUrl}/api/auth/google/callback?${rawParams}`);
      
      // 5. Secure the session
      if (response && response.jwt) {
        token.value = response.jwt;
        user.value = response.user;
        
        // Success! Hard redirect to the homepage
        window.location.href = '/';
      } else {
        throw new Error("Strapi did not return a valid session token.");
      }

    } catch (error) {
      console.error("Strapi Trade Failed:", error);
      errorMsg.value = `Server rejected the trade: ${error.message || 'Unknown Error'}`;
    }
  } else {
    errorMsg.value = "No authentication data found in the URL. Please try logging in again.";
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] flex flex-col justify-center items-center p-6">
    
    <div v-if="!errorMsg" class="flex flex-col items-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900 mb-4"></div>
      <h2 class="text-xl font-bold text-stone-900 tracking-tight">Authenticating...</h2>
      <p class="text-stone-500 mt-2">Securing your session.</p>
    </div>

    <div v-else class="text-center max-w-lg w-full bg-white p-8 rounded-xl shadow-lg border border-red-100 break-words">
      <div class="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
      </div>
      <h2 class="text-xl font-bold text-stone-900 tracking-tight mb-4">Authentication Failed</h2>
      
      <div class="bg-red-50 text-red-800 text-sm font-mono p-4 rounded-md text-left mb-6 overflow-x-auto">
        <strong>Error:</strong> {{ errorMsg }}
      </div>

      <NuxtLink to="/login" class="mt-8 inline-block w-full text-center text-sm font-bold bg-stone-900 text-white px-6 py-3 rounded-md hover:bg-stone-800 transition-colors shadow-sm">
        Return to Login
      </NuxtLink>
    </div>

  </div>
</template>