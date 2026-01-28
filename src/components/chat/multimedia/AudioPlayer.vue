<template>
  <div class="audio-player">
    <v-card class="rounded-lg" max-width="400">
      <v-card-text>
        <div class="d-flex align-center">
          <v-btn
            icon
            size="small"
            color="primary"
            @click="togglePlay"
          >
            <v-icon>{{ isPlaying ? 'mdi-pause' : 'mdi-play' }}</v-icon>
          </v-btn>
          <div class="ml-3 flex-grow-1">
            <v-progress-linear
              :model-value="progress"
              color="primary"
              height="4"
              class="mb-1"
            />
            <div class="text-caption text-grey">
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </div>
          </div>
        </div>
        <audio
          ref="audioRef"
          :src="audioSource"
          @timeupdate="onTimeUpdate"
          @loadedmetadata="onLoadedMetadata"
          @ended="onEnded"
        />
      </v-card-text>
      <v-card-text v-if="(audio as any).transcript" class="pt-0">
        <div class="text-caption font-weight-bold">转录:</div>
        <div class="text-caption">{{ (audio as any).transcript }}</div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { AudioData } from '@/types'
import { decodeBase64Audio, isPcmAudio } from '@/lib/audio'

const props = defineProps<{
  audio: AudioData
}>()

const audioRef = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const audioSource = ref('')

const progress = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

function loadAudio() {
  if (props.audio.url) {
    audioSource.value = props.audio.url
  } else if (props.audio.base64_audio) {
    const mimeType = props.audio.mime_type || 'audio/mpeg'
    if (isPcmAudio(mimeType)) {
      audioSource.value = decodeBase64Audio(props.audio.base64_audio, mimeType)
    } else {
      audioSource.value = `data:${mimeType};base64,${props.audio.base64_audio}`
    }
  }
}

function togglePlay() {
  if (!audioRef.value) return
  
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play()
  }
  isPlaying.value = !isPlaying.value
}

function onTimeUpdate() {
  if (audioRef.value) {
    currentTime.value = audioRef.value.currentTime
  }
}

function onLoadedMetadata() {
  if (audioRef.value) {
    duration.value = audioRef.value.duration
  }
}

function onEnded() {
  isPlaying.value = false
  currentTime.value = 0
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

watch(() => props.audio, () => {
  isPlaying.value = false
  currentTime.value = 0
  loadAudio()
})

onMounted(() => {
  loadAudio()
})
</script>
