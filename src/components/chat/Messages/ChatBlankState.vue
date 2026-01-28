<template>
  <div class="chat-blank-state d-flex flex-column align-center justify-center" style="height: 100%;">
    <v-icon size="80" color="grey-lighten-1" class="mb-4">
      mdi-message-text
    </v-icon>
    <div class="text-h6 text-grey-darken-1">{{ t('chat.blankState') }}</div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
