<template>
  <v-app-bar class="app-bar" flat>
    <v-app-bar-nav-icon
      :icon="isSidebarOpen ? 'mdi-close' : 'mdi-menu'"
      @click="toggleSidebar"
    />

    <div class="d-flex align-center">
      <v-icon color="primary" size="28" class="mr-2">mdi-robot</v-icon>
      <v-app-bar-title class="text-h6 font-weight-bold">
        <span class="gradient-text">Agent UI</span>
      </v-app-bar-title>
    </div>

    <v-spacer />

    <v-btn
      icon="mdi-cog"
      variant="text"
      @click="showSettings = true"
    />

    <v-dialog v-model="showSettings" max-width="400">
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon class="mr-2">mdi-cog</v-icon>
          {{ t('settings.title') }}
        </v-card-title>
        <v-card-text>
          <div class="mb-4">
            <div class="text-caption text-medium-emphasis mb-2">{{ t('settings.language') }}</div>
            <v-select
              v-model="currentLocale"
              :items="languageOptions"
              item-title="label"
              item-value="value"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            @click="showSettings = false"
          >
            {{ t('common.close') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app-bar>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { setI18nLanguage, type Locale } from '@/plugins/i18n'

const { t } = useI18n()
const store = useAppStore()

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const showSettings = ref(false)

const isSidebarOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const currentLocale = computed({
  get: () => store.config.locale,
  set: (val: Locale) => {
    store.setLocale(val)
    setI18nLanguage(val)
  }
})

const languageOptions = computed(() => [
  { label: t('settings.languageOptions.en'), value: 'en' },
  { label: t('settings.languageOptions.zh'), value: 'zh' }
])

function toggleSidebar() {
  emit('update:modelValue', !isSidebarOpen.value)
}
</script>

<style scoped>
.app-bar {
  background: rgb(var(--v-theme-surface)) !important;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.gradient-text {
  background: rgb(var(--v-theme-primary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
</style>
