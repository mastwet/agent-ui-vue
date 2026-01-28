export type IconType = 
  | 'open-ai' | 'mistral' | 'gemini' | 'aws' | 'azure' | 'anthropic'
  | 'groq' | 'fireworks' | 'deepseek' | 'cohere' | 'ollama' | 'xai'

export function getProviderIcon(provider: string): IconType | null {
  const providerMap: Record<string, IconType> = {
    'openai': 'open-ai',
    'anthropic': 'anthropic',
    'google': 'gemini',
    'aws': 'aws',
    'azure': 'azure',
    'mistral': 'mistral',
    'groq': 'groq',
    'fireworks': 'fireworks',
    'deepseek': 'deepseek',
    'cohere': 'cohere',
    'ollama': 'ollama',
    'xai': 'xai'
  }
  
  return providerMap[provider.toLowerCase()] || null
}
