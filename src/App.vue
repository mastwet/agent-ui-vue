<template>
  <v-app>
    <router-view />
    <ToastContainer />
    
    <v-dialog
      v-model="showConnectionErrorDialog"
      max-width="400"
      persistent
    >
      <v-card>
        <v-card-title class="text-h6">
          <v-icon color="error" class="mr-2">mdi-alert-circle</v-icon>
          {{ t('connection.connectionFailed') }}
        </v-card-title>
        <v-card-text>
          {{ t('connection.connectionFailedMessage') }}
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            variant="text"
            @click="handleRetry"
          >
            {{ t('common.retry') }}
          </v-btn>
          <v-btn
            variant="text"
            @click="handleDismiss"
          >
            {{ t('common.close') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-overlay
      v-model="isAutoConnecting"
      class="align-center justify-center"
      persistent
      :opacity="0.8"
    >
      <div class="text-center">
        <v-progress-circular
          indeterminate
          color="primary"
          size="64"
        />
        <div class="text-white mt-4">
          {{ t('connection.connecting') }}
          <span v-if="connectionRetryCount > 0">
            {{ t('connection.retryCount', { count: connectionRetryCount }) }}
          </span>
        </div>
      </div>
    </v-overlay>
  </v-app>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ToastContainer from '@/components/common/ToastContainer.vue'
import { useAutoConnect } from '@/composables/useAutoConnect'
import { useAppStore } from '@/stores'

const { t } = useI18n()
const store = useAppStore()
const { retryConnection } = useAutoConnect()

const showConnectionErrorDialog = computed({
  get: () => store.showConnectionErrorDialog,
  set: (val) => store.setShowConnectionErrorDialog(val)
})

const isAutoConnecting = computed(() => store.isAutoConnecting)
const connectionRetryCount = computed(() => store.connectionRetryCount)

function handleRetry() {
  retryConnection()
}

function handleDismiss() {
  store.setShowConnectionErrorDialog(false)
}
</script>
