<script setup>
const props = defineProps({
  chapters: { type: Array, required: true },
  activeChapterIndex: { type: Number, default: 0 }
})

const emit = defineEmits(['seek-to'])

// Strapi Blocks Parser safely tucked away inside the component that uses it
const parseStrapiBlocks = (blocksData) => {
  if (!blocksData) return '';
  if (typeof blocksData === 'string') return blocksData; 
  if (Array.isArray(blocksData)) {
    return blocksData.map(block => {
      if (block.children) {
        return `<p class="mb-3 last:mb-0 leading-relaxed text-[15px]">${block.children.map(child => child.text).join('')}</p>`;
      }
      return '';
    }).join('');
  }
  return '';
}
</script>

<template>
  <div class="w-full">
    
    <div class="flex items-center justify-between mb-8 pb-4 border-b border-stone-200 mt-2">
      <h3 class="text-2xl font-bold text-stone-900 tracking-tight">Study Notes</h3>
      <span class="text-xs font-bold uppercase tracking-widest text-stone-400 bg-white px-3 py-1 rounded-full border border-stone-100 shadow-sm">Syncs with Video</span>
    </div>

    <div class="space-y-5">
      <div v-if="!chapters.length" class="p-8 text-center text-stone-400 italic border border-stone-200 rounded-md bg-white">
        No study notes available.
      </div>

      <div 
        v-for="(chapter, index) in chapters" 
        :key="index"
        class="group relative bg-white border rounded-md p-7 cursor-pointer transition-all duration-300"
        :class="activeChapterIndex === index 
          ? 'border-stone-900 shadow-lg ring-1 ring-stone-900 scale-[1.01]' 
          : 'border-stone-200 hover:border-stone-400 hover:shadow-md'"
        @click="$emit('seek-to', chapter.seconds)"
      >
        <div 
          class="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-md transition-colors duration-300"
          :class="activeChapterIndex === index ? 'bg-stone-900' : 'bg-transparent group-hover:bg-stone-200'"
        ></div>

        <div class="pl-2">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-4">
            <h4 class="text-[1.3rem] font-bold text-stone-900 leading-tight group-hover:text-stone-600 transition-colors">
              {{ chapter.Title }}
            </h4>
            <span 
              class="font-mono text-[13px] font-bold px-3 py-1.5 rounded-md transition-colors flex-shrink-0 mt-1 sm:mt-0"
              :class="activeChapterIndex === index ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-600'"
            >
              {{ chapter.StartTime }}
            </span>
          </div>

          <div class="text-stone-600 text-base" v-html="parseStrapiBlocks(chapter.Summary)"></div>
          
          <div v-if="chapter.Scriptures" class="mt-6 pt-5 border-t border-stone-100 flex items-center gap-2">
            <span class="text-[11px] font-bold uppercase tracking-widest text-stone-400">References:</span>
            <span class="text-sm font-semibold text-stone-800 bg-stone-100 px-3 py-1 rounded-sm">{{ chapter.Scriptures }}</span>
          </div>
        </div>
      </div>
      
    </div>
  </div>
</template>