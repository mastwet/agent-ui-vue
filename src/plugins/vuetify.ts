import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        colors: {
          primary: '#10B981',
          secondary: '#6366F1',
          background: '#0F172A',
          surface: '#1E293B',
          error: '#EF4444',
          success: '#22C55E',
          warning: '#F59E0B'
        }
      }
    }
  }
})
