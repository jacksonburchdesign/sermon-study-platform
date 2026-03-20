<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  videoUrl: { type: String, required: true },
  chapters: { type: Array, default: () => [] }
})

// ADDED: 'time-update' and 'video-ended' so the parent can track progress
const emit = defineEmits(['chapter-change', 'time-update', 'video-ended'])

const playerContainer = ref(null)
const videoRef = ref(null)
const isPlaying = ref(false)
const isFullScreen = ref(false)
const duration = ref(0)
const currentTime = ref(0)

let metaInterval;
onMounted(() => {
  metaInterval = setInterval(() => {
    if (videoRef.value && videoRef.value.duration > 0) {
      duration.value = videoRef.value.duration
      clearInterval(metaInterval)
    }
  }, 200)

  document.addEventListener('fullscreenchange', () => {
    isFullScreen.value = !!document.fullscreenElement;
  });
})

onUnmounted(() => {
  if (metaInterval) clearInterval(metaInterval)
})

const onTimeUpdate = () => {
  currentTime.value = videoRef.value.currentTime
  
  // ADDED: Tell the parent exactly what second we are on
  emit('time-update', currentTime.value)
  
  let activeIdx = 0
  for (let i = props.chapters.length - 1; i >= 0; i--) {
    if (currentTime.value >= props.chapters[i].seconds - 0.5) {
      activeIdx = i
      break
    }
  }
  emit('chapter-change', activeIdx)
}

// ADDED: Tell the parent when the video is completely done
const onEnded = () => {
  isPlaying.value = false
  emit('video-ended')
}

const togglePlay = () => {
  if (videoRef.value.paused) { videoRef.value.play(); isPlaying.value = true }
  else { videoRef.value.pause(); isPlaying.value = false }
}

// This waits to make sure the video is loaded before jumping, and safely handles autoplay blocks
const seekTo = (sec, autoPlay = true) => {
  if (!videoRef.value) return;
  
  const attemptSeek = setInterval(() => {
    if (videoRef.value.readyState >= 1) {
      videoRef.value.currentTime = sec;
      if (autoPlay) {
        videoRef.value.play().catch(() => console.log("Browser blocked autoplay."));
        isPlaying.value = true;
      }
      clearInterval(attemptSeek);
    }
  }, 100);
}

const seekFromBar = (e) => {
  if (!duration.value) return;
  const rect = e.currentTarget.getBoundingClientRect()
  const percent = (e.clientX - rect.left) / rect.width
  videoRef.value.currentTime = percent * duration.value
  if (!isPlaying.value) togglePlay()
}

const toggleFullScreen = async () => {
  if (!document.fullscreenElement) {
    if (playerContainer.value.requestFullscreen) await playerContainer.value.requestFullscreen();
  } else {
    if (document.exitFullscreen) await document.exitFullscreen();
  }
}

defineExpose({ seekTo })

const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds === 0) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

const currentChapterTitle = computed(() => {
  if (!props.chapters.length) return '';
  for (let i = props.chapters.length - 1; i >= 0; i--) {
    if (currentTime.value >= props.chapters[i].seconds - 0.5) return props.chapters[i].Title;
  }
  return props.chapters[0]?.Title || '';
})
</script>

<template>
  <div ref="playerContainer" class="relative w-full h-full bg-black group select-none flex flex-col justify-center" style="aspect-ratio: 16/9;">
    <video 
      ref="videoRef"
      :src="videoUrl" 
      @click="togglePlay"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      class="w-full h-full object-cover"
    ></video>

    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-20 pb-4 px-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300" :class="{ 'opacity-100': !isPlaying }">
      
      <div v-if="currentChapterTitle" class="mb-2 text-white font-semibold tracking-wide text-sm drop-shadow-md flex items-center gap-2">
        <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
        {{ currentChapterTitle }}
      </div>
      
      <div class="h-1.5 w-full bg-white/30 rounded-full relative cursor-pointer mb-4 group/bar" @click="seekFromBar">
        <div class="absolute inset-y-0 left-0 bg-red-600 rounded-full pointer-events-none" :style="{ width: duration ? `${(currentTime/duration)*100}%` : '0%' }"></div>
        <div v-for="c in chapters" :key="c.seconds" class="absolute h-full w-0.5 bg-black pointer-events-none" :style="{ left: duration ? `${(c.seconds/duration)*100}%` : '0%' }" v-show="c.seconds > 0"></div>
        <div class="absolute inset-0 group-hover/bar:scale-y-[2] transition-transform origin-bottom"></div>
      </div>

      <div class="flex items-center justify-between text-white">
        <div class="flex items-center gap-4">
          <button @click="togglePlay" class="hover:text-stone-300 transition-transform transform hover:scale-110">
            <svg v-if="!isPlaying" class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path></svg>
            <svg v-else class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
          </button>
          <span class="font-mono text-sm font-semibold tracking-wide drop-shadow-md">
            {{ formatTime(currentTime) }} <span class="text-stone-400 font-normal px-1">/</span> {{ formatTime(duration) }}
          </span>
        </div>
        <button @click="toggleFullScreen" class="hover:text-stone-300 transition-transform transform hover:scale-110">
          <svg v-if="!isFullScreen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path></svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 14h4v4M4 14l5 5M20 10h-4V6m4 4l-5-5M4 10h4V6m-4 4l5-5M20 14h-4v4m4-4l-5 5"></path></svg>
        </button>
      </div>

    </div>
  </div>
</template>