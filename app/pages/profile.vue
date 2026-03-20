<script setup>
import { computed, onMounted } from 'vue'

const { user, token, logout } = useAuth()
const config = useRuntimeConfig()

onMounted(() => {
  if (!user.value) navigateTo('/login')
})

// Cleanly fetch just the records for THIS WatcherId, and grab the Sermon relation data
const { data: historyRes, pending } = await useFetch(
  `${config.public.strapiUrl}/api/watch-histories?filters[WatcherId][$eq]=${user.value?.id}&populate=sermon&sort=updatedAt:desc`,
  {
    headers: { Authorization: `Bearer ${token.value}` },
    immediate: !!user.value
  }
)

const watchHistories = computed(() => historyRes.value?.data || [])

const formatTime = (seconds) => {
  if (!seconds) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

const getSermonData = (history) => {
  const sermonData = history.attributes.sermon?.data;
  return {
    title: sermonData?.attributes?.Title || 'Unknown Message',
    slug: sermonData?.attributes?.Slug || ''
  }
}
</script>

<template>
  <div v-if="user" class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24">
    
    <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 md:p-12 mb-10 flex flex-col md:flex-row items-center gap-8">
      <div class="w-24 h-24 rounded-full bg-stone-100 border-4 border-white shadow-md flex items-center justify-center text-4xl text-stone-400 font-bold uppercase">
        {{ user.username ? user.username.charAt(0) : 'U' }}
      </div>
      <div class="text-center md:text-left">
        <h1 class="text-3xl font-extrabold text-stone-900 tracking-tight">Welcome back, {{ user.username || 'Student' }}!</h1>
        <p class="text-stone-500 font-medium mt-1">{{ user.email }}</p>
      </div>
      <div class="md:ml-auto">
        <button @click="logout" class="text-sm font-bold text-stone-500 hover:text-red-600 transition-colors px-4 py-2 border border-stone-200 rounded-md hover:border-red-200 hover:bg-red-50">
          Sign Out
        </button>
      </div>
    </div>

    <div>
      <div class="flex items-center justify-between mb-8 pb-4 border-b border-stone-200">
        <h2 class="text-2xl font-bold text-stone-900 tracking-tight">Continue Watching</h2>
        <span class="text-xs font-bold uppercase tracking-widest text-stone-400 bg-white px-3 py-1 rounded-full border border-stone-100">Syncs Automatically</span>
      </div>

      <div v-if="pending" class="text-stone-500 font-medium animate-pulse">Loading your history...</div>
      
      <div v-else-if="watchHistories.length === 0" class="bg-white border border-stone-200 border-dashed rounded-xl p-12 text-center flex flex-col items-center justify-center">
        <svg class="w-12 h-12 text-stone-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <h3 class="text-lg font-bold text-stone-900">No history yet</h3>
        <p class="text-stone-500 mt-1 max-w-sm">When you start watching sermons, your progress will automatically be saved here so you can pick up right where you left off.</p>
        <NuxtLink to="/" class="mt-6 text-sm font-bold bg-stone-900 text-white px-6 py-2.5 rounded-md hover:bg-stone-800 transition-colors shadow-sm">
          Browse Sermons
        </NuxtLink>
      </div>

      <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <NuxtLink 
          v-for="history in watchHistories" 
          :key="history.id"
          :to="getSermonData(history).slug ? `/sermons/${getSermonData(history).slug}` : '#'"
          class="group bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md hover:border-stone-400 transition-all duration-300 flex flex-col"
        >
          <div class="p-6 flex-grow">
            <div class="text-xs font-bold tracking-widest uppercase mb-3" :class="history.attributes.Completed ? 'text-green-600' : 'text-red-600'">
              <span v-if="history.attributes.Completed">Completed</span>
              <span v-else>Resume at {{ formatTime(history.attributes.Progress) }}</span>
            </div>
            
            <h3 class="text-xl font-bold text-stone-900 group-hover:text-stone-600 transition-colors leading-snug">
              {{ getSermonData(history).title }}
            </h3>
          </div>
          
          <div class="bg-stone-50 px-6 py-4 border-t border-stone-100 flex justify-between items-center mt-auto">
            <span class="text-sm font-bold text-stone-700">Continue Study</span>
            <div class="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center transform group-hover:scale-110 transition-transform">
              <svg class="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path></svg>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>

  </div>
</template>