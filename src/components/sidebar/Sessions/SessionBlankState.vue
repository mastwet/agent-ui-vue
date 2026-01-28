<template>
  <div class="session-blank-state d-flex flex-column align-center justify-center pa-4 text-center">
    <v-icon size="48" color="grey-lighten-1" class="mb-2">
      mdi-message-off
    </v-icon>
    <div class="text-body-2 text-grey">{{ t('sidebar.noSessions') }}</div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style scoped>
.session-blank-state {
  height: 100%;
  min-height: 150px;
}
</style>
