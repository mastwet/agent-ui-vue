<template>
  <div class="sessions-container">
    <div class="text-caption font-weight-medium text-uppercase mb-2">{{ t('sidebar.sessions') }}</div>

    <div v-if="isLoading" class="sessions-skeleton">
      <v-skeleton-loader type="list-item-two-line" v-for="i in 5" :key="i" class="mb-2" />
    </div>

    <div v-else-if="!sessions || sessions.length === 0" class="sessions-empty">
      <SessionBlankState />
    </div>

    <v-list v-else density="compact" class="sessions-list pa-0">
      <SessionItem
        v-for="(session, index) in sessions"
        :key="`${session.id}-${index}`"
        :session_name="session.name"
        :session_id="session.id"
        :created_at="session.created_at"
        :is-selected="selectedSessionId === session.id"
        @click="handleSessionClick(session.id)"
      />
    </v-list>

    <DeleteSessionModal
      v-model="showDeleteModal"
      :session-name="deletingSessionName"
      @confirm="confirmDelete"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { useSessionLoader } from '@/hooks/useSessionLoader'
import { useQueryParams } from '@/composables/useQueryParams'
import SessionItem from './SessionItem.vue'
import SessionBlankState from './SessionBlankState.vue'
import DeleteSessionModal from './DeleteSessionModal.vue'

const { t } = useI18n()
const store = useAppStore()
const { getSessions } = useSessionLoader()
const { useQueryState } = useQueryParams()

const [agentId] = useQueryState('agent', { defaultValue: null })
const [teamId] = useQueryState('team', { defaultValue: null })
const [sessionId] = useQueryState('session', { defaultValue: null })
const [dbId] = useQueryState('db_id', { defaultValue: null })

const showDeleteModal = ref(false)
const deletingSessionId = ref<string | null>(null)
const deletingSessionName = ref('')

const sessions = computed(() => store.sessions)
const isLoading = computed(() => store.isSessionsLoading)
const selectedSessionId = computed(() => store.selectedSessionId || sessionId.value)

async function loadSessions() {
  if (!store.config.endpoint.url || store.isEndpointLoading) return
  
  const entityType = store.config.selectedMode
  const selectedId = entityType === 'agent' ? agentId.value : teamId.value
  
  if (!selectedId || !dbId.value) {
    store.setSessionsData([])
    return
  }

  await getSessions({
    entityType,
    agentId: agentId.value,
    teamId: teamId.value,
    dbId: dbId.value
  })
}

async function loadSessionMessages(id: string) {
  const entityType = store.config.selectedMode
  const selectedId = entityType === 'agent' ? agentId.value : teamId.value
  
  if (!store.config.endpoint.url || !id || !selectedId || !dbId.value) return

  const { getSession } = useSessionLoader()
  await getSession({
    entityType,
    agentId: agentId.value,
    teamId: teamId.value,
    dbId: dbId.value
  }, id)
}

function handleSessionClick(id: string) {
  store.setSelectedSessionId(id)
}

function handleDeleteClick(id: string, name: string) {
  deletingSessionId.value = id
  deletingSessionName.value = name
  showDeleteModal.value = true
}

async function confirmDelete() {
  if (deletingSessionId.value) {
    store.deleteSession(deletingSessionId.value)
    showDeleteModal.value = false
    deletingSessionId.value = null
  }
}

watch([agentId, teamId, dbId], () => {
  loadSessions()
})

watch(sessionId, (newSessionId) => {
  if (newSessionId) {
    loadSessionMessages(newSessionId)
  }
})

onMounted(() => {
  loadSessions()
  if (sessionId.value) {
    loadSessionMessages(sessionId.value)
  }
})
</script>

<style scoped>
.sessions-container {
  width: 100%;
}

.sessions-list {
  max-height: calc(100vh - 350px);
  overflow-y: auto;
}

.sessions-empty {
  max-height: 200px;
}

.sessions-skeleton {
  max-height: calc(100vh - 350px);
  overflow: hidden;
}
</style>
