<template>
  <div class="auth-token">
    <div class="text-caption font-weight-medium text-uppercase text-primary mb-2">{{ t('auth.authToken') }}</div>
    
    <div v-if="isEditing" class="d-flex align-center gap-1">
      <v-text-field
        v-model="tokenValue"
        type="password"
        :placeholder="t('auth.tokenPlaceholder')"
        density="compact"
        variant="outlined"
        hide-details
        class="flex-grow-1"
        @keydown.enter="handleSave"
        @keydown.escape="handleCancel"
        autofocus
      />
      <v-btn icon="mdi-check" size="small" color="success" variant="text" @click="handleSave" />
      <v-btn icon="mdi-close" size="small" variant="text" @click="handleCancel" />
    </div>

    <div v-else class="d-flex align-center gap-1">
      <div
        class="token-display flex-grow-1 d-flex align-center justify-between pa-2 rounded cursor-pointer"
        @click="startEditing"
        @mouseenter="isHovering = true"
        @mouseleave="isHovering = false"
      >
        <span class="text-caption text-truncate">
          {{ isHovering ? displayValue : maskedValue }}
        </span>
        <v-icon size="small" color="grey">{{ isHovering ? 'mdi-pencil' : maskedValueIcon }}</v-icon>
      </div>
      <v-btn
        v-if="authToken"
        icon="mdi-delete"
        size="small"
        variant="text"
        color="grey"
        @click="handleClear"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'

const { t } = useI18n()
const store = useAppStore()

const isEditing = ref(false)
const isHovering = ref(false)
const tokenValue = ref('')

const authToken = computed(() => store.config.authToken)

const maskedValue = computed(() => {
  if (!authToken.value) return 'NO TOKEN SET'
  return '*'.repeat(Math.min(authToken.value.length, 20)) + (authToken.value.length > 20 ? '...' : '')
})

const maskedValueIcon = computed(() => {
  if (!authToken.value) return 'mdi-lock-open'
  return 'mdi-lock'
})

const displayValue = computed(() => authToken.value || 'NO TOKEN SET')

watch(authToken, (newValue) => {
  tokenValue.value = newValue || ''
})

onMounted(() => {
  tokenValue.value = authToken.value || ''
})

function startEditing() {
  tokenValue.value = authToken.value || ''
  isEditing.value = true
  isHovering.value = false
}

function handleSave() {
  store.updateAuthToken(tokenValue.value.trim())
  isEditing.value = false
}

function handleCancel() {
  tokenValue.value = authToken.value || ''
  isEditing.value = false
  isHovering.value = false
}

function handleClear() {
  store.updateAuthToken('')
  tokenValue.value = ''
  isEditing.value = false
}
</script>

<style scoped>
.auth-token {
  width: 100%;
}

.token-display {
  background-color: rgba(var(--v-theme-on-surface), 0.08);
  border: 1px solid rgba(var(--v-theme-primary), 0.15);
  transition: all 0.2s ease;
}

.token-display:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}
</style>
