<script setup>
import { ref, computed, onMounted } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()
const { user, token } = useAuth()

const { data: response, pending, error } = await useFetch(
  `${config.public.strapiUrl}/api/sermons?filters[Slug][$eq]=${route.params.slug}&populate=*`
)

const sermon = computed(() => response.value?.data?.[0])

// UPDATED: Checks for YouTube URL first, then falls back to MP4
const videoUrl = computed(() => {
  if (sermon.value?.attributes?.youtubeUrl) {
    return sermon.value.attributes.youtubeUrl;
  }
  const relativePath = sermon.value?.attributes?.VideoFile?.data?.attributes?.url
  return relativePath ? `${config.public.strapiUrl}${relativePath}` : null
})

const processedChapters = computed(() => {
  if (!sermon.value?.attributes?.Chapters) return [];
  return sermon.value.attributes.Chapters.map(c => {
    const parts = c.StartTime.split(':');
    let sec = 0;
    if (parts.length === 2) sec = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    if (parts.length === 3) sec = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
    return { ...c, seconds: sec };
  });
})

const playerRef = ref(null)
const historyId = ref(null)
const lastSavedTime = ref(0)
const isHistoryLoaded = ref(false)
const activeChapterIndex = ref(0)

// 1. Fetch existing history on load
const loadWatchHistory = async () => {
  if (!user.value || !sermon.value) return;
  
  try {
    // THE BYPASS: Filter cleanly by our new custom WatcherId field!
    const res = await $fetch(`${config.public.strapiUrl}/api/watch-histories?filters[WatcherId][$eq]=${user.value.id}&filters[sermon][id][$eq]=${sermon.value.id}&populate=sermon`, {
      headers: { Authorization: `Bearer ${token.value}` }
    });
    
    if (res.data && res.data.length > 0) {
      historyId.value = res.data[0].id;
      const savedProgress = res.data[0].attributes.Progress;
      
      if (savedProgress > 0 && playerRef.value) {
        playerRef.value.seekTo(savedProgress, false);
      }
    }
  } catch (e) {
    console.error("Failed to load history", e);
  } finally {
    isHistoryLoaded.value = true;
  }
}

// 2. Save progress to Strapi
const saveProgress = async (currentTime, isCompleted = false) => {
  if (!user.value || !sermon.value || !isHistoryLoaded.value) return;
  if (!isCompleted && Math.abs(currentTime - lastSavedTime.value) < 5) return;

  const payload = {
    data: {
      Progress: Math.floor(currentTime),
      Completed: isCompleted,
      WatcherId: Number(user.value.id), // Save to our new plain number field
      sermon: Number(sermon.value.id),  // Keep the sermon relation so we can get the title
      publishedAt: new Date().toISOString()
    }
  };

  try {
    if (historyId.value) {
      await $fetch(`${config.public.strapiUrl}/api/watch-histories/${historyId.value}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token.value}` },
        body: payload
      });
    } else {
      const res = await $fetch(`${config.public.strapiUrl}/api/watch-histories`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token.value}` },
        body: payload
      });
      historyId.value = res.data.id; 
    }
    lastSavedTime.value = currentTime;
  } catch (e) {
    console.error("Failed to save progress", e);
  }
}

onMounted(() => {
  setTimeout(loadWatchHistory, 500);
})

const handleSeek = (seconds) => {
  if (playerRef.value) playerRef.value.seekTo(seconds)
}
</script>

<template>
  <div class="min-h-screen bg-[#F9F9F8] text-stone-900 font-sans antialiased pb-32">
    
    <div v-if="pending" class="flex justify-center items-center h-64">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"></div>
    </div>
    
    <div v-else-if="sermon" class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
      
      <div class="mb-10 max-w-4xl">
        <h1 class="text-4xl md:text-[3.5rem] font-extrabold tracking-tight leading-[1.1] mb-3">{{ sermon.attributes.Title }}</h1>
        <p class="text-stone-500 font-bold tracking-widest uppercase text-xs">Interactive Study Guide</p>
      </div>

      <div class="flex flex-col lg:flex-row gap-10 xl:gap-16 items-start">
        
        <div class="w-full lg:w-[55%]">
          <StudyNotes 
            :chapters="processedChapters" 
            :activeChapterIndex="activeChapterIndex"
            @seek-to="handleSeek"
          />
        </div>

        <div class="w-full lg:w-[45%] lg:sticky lg:top-24 z-40">
          <div class="shadow-2xl rounded-xl overflow-hidden ring-1 ring-black/5">
            <SermonVideoPlayer 
              ref="playerRef"
              :videoUrl="videoUrl"
              :chapters="processedChapters"
              @chapter-change="activeChapterIndex = $event"
              @time-update="saveProgress($event, false)"
              @video-ended="saveProgress(lastSavedTime, true)"
            />
          </div>
        </div>

      </div>

    </div>
  </div>
</template>