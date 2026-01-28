<template>
  <div class="main-layout d-flex fill-height">
    <Sidebar
      v-model="sidebarOpen"
      :permanent="sidebarPermanent"
    />

    <div
      v-if="sidebarOpen && !sidebarPermanent"
      class="sidebar-overlay"
      @click="closeSidebar"
    />

    <div class="chat-container flex-grow-1 d-flex flex-column">
      <AppBar v-model="sidebarOpen" />
      <ChatArea />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useAppStore } from '@/stores'
import { useQueryParams } from '@/composables/useQueryParams'
import Sidebar from '@/components/sidebar/Sidebar.vue'
import AppBar from '@/components/common/AppBar.vue'
import ChatArea from '@/components/chat/ChatArea.vue'

const { useQueryState } = useQueryParams()
const [sessionId, setSessionId] = useQueryState('session', { defaultValue: null })

const store = useAppStore()
const sidebarOpen = ref(false)
const sidebarPermanent = ref(false)

function closeSidebar() {
  sidebarOpen.value = false
}

onMounted(() => {
  if (sessionId.value) {
    store.setSelectedSessionId(sessionId.value)
  }
})

watch(() => store.selectedSessionId, (newSessionId) => {
  if (newSessionId) {
    setSessionId(newSessionId)
  }
})
</script>

<style scoped>
.main-layout {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: rgb(var(--v-theme-background));
}

.chat-container {
  height: 100%;
  overflow: hidden;
  position: relative;
}

.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
