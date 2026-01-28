<template>
  <div class="entity-selector">
    <template v-if="mode === 'agent'">
      <div class="text-caption font-weight-medium text-uppercase text-primary mb-2">{{ t('entity.selectAgent') }}</div>
      <v-progress-linear v-if="isLoading" indeterminate color="primary" class="mb-2" />
      <v-list v-if="agents.length > 0" density="compact" nav class="pa-0">
        <v-list-item
          v-for="agent in agents"
          :key="agent.id"
          :value="agent.id"
          :active="selectedEntityId === agent.id"
          @click="selectEntity(agent.id)"
          class="mb-1 rounded"
        >
          <template #prepend>
            <v-icon size="small">mdi-account</v-icon>
          </template>
          <v-list-item-title>{{ agent.name || agent.id }}</v-list-item-title>
          <v-list-item-subtitle v-if="agent.model">
            {{ agent.model.provider }}/{{ agent.model.model }}
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>
      <div v-else-if="!isLoading" class="text-caption text-grey">
        {{ t('entity.noAgents') }}
      </div>
    </template>

    <template v-else>
      <div class="text-caption font-weight-medium text-uppercase text-primary mb-2">{{ t('entity.selectTeam') }}</div>
      <v-progress-linear v-if="isLoading" indeterminate color="primary" class="mb-2" />
      <v-list v-if="teams.length > 0" density="compact" nav class="pa-0">
        <v-list-item
          v-for="team in teams"
          :key="team.id"
          :value="team.id"
          :active="selectedEntityId === team.id"
          @click="selectEntity(team.id)"
          class="mb-1 rounded"
        >
          <template #prepend>
            <v-icon size="small">mdi-account-group</v-icon>
          </template>
          <v-list-item-title>{{ team.name || team.id }}</v-list-item-title>
          <v-list-item-subtitle v-if="team.model">
            {{ team.model.provider }}/{{ team.model.model }}
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>
      <div v-else-if="!isLoading" class="text-caption text-grey">
        {{ t('entity.noTeams') }}
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { useQueryParams } from '@/composables/useQueryParams'

const { t } = useI18n()
const store = useAppStore()
const { useQueryState } = useQueryParams()

const mode = computed(() => store.config.selectedMode)
const agents = computed(() => store.agents)
const teams = computed(() => store.teams)
const selectedEntityId = computed(() => store.config.selectedEntityId)
const isLoading = computed(() => store.isEndpointLoading)

const [, setAgentId] = useQueryState('agent', { defaultValue: null })
const [, setTeamId] = useQueryState('team', { defaultValue: null })

function selectEntity(entityId: string) {
  store.setSelectedEntity(mode.value, entityId)
  
  if (mode.value === 'agent') {
    setAgentId(entityId)
    setTeamId(null)
  } else {
    setTeamId(entityId)
    setAgentId(null)
  }
}
</script>

<style scoped>
.entity-selector {
  width: 100%;
}

.v-list-item--active {
  background-color: rgba(var(--v-theme-primary), 0.12);
}
</style>
