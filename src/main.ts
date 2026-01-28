import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import i18n, { setI18nLanguage } from './plugins/i18n'
import './assets/scrollbar.css'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(vuetify)
app.use(i18n)

// Initialize locale from persisted store after pinia is ready
import { useAppStore } from './stores'
const store = useAppStore()
setI18nLanguage(store.config.locale)

app.mount('#app')
