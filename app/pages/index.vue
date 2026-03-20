<script setup>
const config = useRuntimeConfig()

const { data: response, pending, error } = await useFetch(
  `${config.public.strapiUrl}/api/sermons?populate=*`
)

const sermons = computed(() => response.value?.data || [])

// The parser to clean up the Strapi Blocks format for our preview text
const parseStrapiBlocks = (blocksData) => {
  if (!blocksData) return '';
  if (typeof blocksData === 'string') return blocksData; 
  if (Array.isArray(blocksData)) {
    return blocksData.map(block => {
      if (block.children) {
        return block.children.map(child => child.text).join(' ');
      }
      return '';
    }).join(' ');
  }
  return '';
}
</script>

<template>
  <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h2 class="text-4xl font-extrabold text-stone-900 tracking-tight mb-10">Latest Messages</h2>

    <div v-if="pending" class="text-stone-500 animate-pulse font-medium">Loading messages...</div>
    <div v-else-if="error" class="text-red-500 font-medium">Error: {{ error.message }}</div>
    <div v-else-if="sermons.length === 0" class="text-stone-500 font-medium">No messages found.</div>

    <div v-else class="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      <div 
        v-for="sermon in sermons" 
        :key="sermon.id" 
        class="bg-white overflow-hidden rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group"
      >
        <div class="p-8 flex flex-col h-full">
          <h3 class="text-2xl font-bold text-stone-900 mb-3 group-hover:text-stone-600 transition-colors">
            {{ sermon.attributes.Title }}
          </h3>
          
          <p class="text-[15px] text-stone-500 mb-6 line-clamp-3 leading-relaxed">
            {{ parseStrapiBlocks(sermon.attributes.Transcript) }}
          </p>
          
          <div class="mt-auto pt-5 border-t border-stone-100">
            <NuxtLink 
              :to="`/sermons/${sermon.attributes.Slug}`"
              class="inline-flex items-center gap-2 text-sm font-bold text-stone-900 group-hover:text-stone-500 transition-colors"
            >
              Watch Sermon
              <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>