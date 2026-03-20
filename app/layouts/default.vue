<script setup>
import { ref } from 'vue'

const { user, logout } = useAuth()
const isMenuOpen = ref(false)
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] flex flex-col">
    
    <nav class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200 shadow-sm">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          
          <div class="flex items-center">
            <NuxtLink href="/" class="flex items-center gap-2 group">
              <div class="w-8 h-8 bg-stone-900 rounded-md flex items-center justify-center group-hover:bg-stone-700 transition-colors">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
              </div>
              <span class="font-extrabold text-xl text-stone-900 tracking-tight">StudyPlatform</span>
            </NuxtLink>
          </div>

          <div class="flex items-center gap-4">
            
            <template v-if="!user">
              <NuxtLink to="/login" class="text-sm font-bold text-stone-600 hover:text-stone-900 transition-colors">Sign In</NuxtLink>
              <NuxtLink to="/login" class="text-sm font-bold bg-stone-900 text-white px-4 py-2 rounded-md hover:bg-stone-800 transition-colors shadow-sm">Get Started</NuxtLink>
            </template>

            <template v-else>
              <div class="relative">
                <button @click="isMenuOpen = !isMenuOpen" class="flex items-center gap-2 focus:outline-none">
                  <span class="text-sm font-bold text-stone-700 hidden sm:block">{{ user.username || user.email }}</span>
                  <div class="w-9 h-9 rounded-full bg-stone-200 border-2 border-white shadow-sm flex items-center justify-center text-stone-600 font-bold uppercase overflow-hidden">
                    {{ user.username ? user.username.charAt(0) : 'U' }}
                  </div>
                </button>

                <div v-if="isMenuOpen" @click.away="isMenuOpen = false" class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-stone-100 ring-1 ring-black ring-opacity-5">
                  <NuxtLink to="/profile" @click="isMenuOpen = false" class="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50 font-medium">Dashboard</NuxtLink>
                  <button @click="logout" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium">Sign out</button>
                </div>
              </div>
            </template>

          </div>
        </div>
      </div>
    </nav>

    <main class="flex-grow">
      <slot />
    </main>

  </div>
</template>