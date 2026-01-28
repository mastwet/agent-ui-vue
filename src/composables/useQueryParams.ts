import { ref, watch, type Ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

export function useQueryParams() {
  const router = useRouter()
  const route = useRoute()

  function getQueryParam(key: string): string | null {
    return route.query[key] as string | null || null
  }

  function setQueryParam(key: string, value: string | null, options: { history?: 'push' | 'replace' } = {}) {
    const currentQuery = { ...route.query }
    
    if (value === null || value === undefined || value === '') {
      delete currentQuery[key]
    } else {
      currentQuery[key] = value
    }

    const method = options.history === 'push' ? router.push : router.replace
    method({ query: currentQuery })
  }

  function parseQueryParam<T>(key: string, parser: (value: string | null) => T, defaultValue: T): Ref<T> {
    const value = ref<T>(defaultValue)
    
    watch(
      () => route.query[key],
      (newValue) => {
        if (newValue === undefined || newValue === null) {
          value.value = defaultValue
        } else if (Array.isArray(newValue)) {
          value.value = parser(newValue[0] as string) as T
        } else {
          value.value = parser(newValue as string) as T
        }
      },
      { immediate: true }
    )

    return value
  }

  function useQueryState(key: string, options: {
    parse?: (value: string | null) => any
    defaultValue?: any
    history?: 'push' | 'replace'
  } = {}) {
    const { parse = (v: string | null) => v, defaultValue = null, history = 'replace' } = options

    const internalValue = ref(getQueryParam(key) || defaultValue)

    const computedValue = ref(getQueryParam(key) || defaultValue)

    watch(
      () => route.query[key],
      (newValue) => {
        if (newValue === undefined || newValue === null) {
          internalValue.value = defaultValue
          computedValue.value = defaultValue
        } else if (Array.isArray(newValue)) {
          const parsed = parse(newValue[0] as string)
          internalValue.value = parsed
          computedValue.value = parsed
        } else {
          const parsed = parse(newValue as string)
          internalValue.value = parsed
          computedValue.value = parsed
        }
      },
      { immediate: true }
    )

    function setValue(newValue: any) {
      const stringValue = newValue === null || newValue === undefined ? null : String(newValue)
      setQueryParam(key, stringValue, { history })
      internalValue.value = newValue
      computedValue.value = newValue
    }

    return [
      computedValue,
      setValue
    ] as [Ref<typeof defaultValue>, (value: any) => void]
  }

  return {
    getQueryParam,
    setQueryParam,
    parseQueryParam,
    useQueryState
  }
}
