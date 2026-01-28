<template>
  <v-layout class="main-layout fill-height">
    <Sidebar
      v-model="sidebarOpen"
      :permanent="sidebarPermanent"
    />

    <AppBar v-model="sidebarOpen" />

    <v-main class="chat-main">
      <div class="chat-container d-flex flex-column fill-height overflow-hidden">
        <ChatArea class="flex-grow-1 min-h-0" />
        <ChatInput class="flex-shrink-0" />
      </div>
    </v-main>

    <!-- Overlay for mobile sidebar -->
    <div
      v-if="sidebarOpen && !sidebarPermanent"
      class="sidebar-overlay"
      @click="closeSidebar"
    />
  </v-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useAppStore } from '@/stores'
import { useQueryParams } from '@/composables/useQueryParams'
import Sidebar from '@/components/sidebar/Sidebar.vue'
import AppBar from '@/components/common/AppBar.vue'
import ChatArea from '@/components/chat/ChatArea.vue'
import ChatInput from '@/components/chat/ChatInput.vue'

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

.chat-main {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.chat-container {
  height: 100%;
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
