import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.funsoul.app',
  appName: '有趣的灵魂',
  webDir: 'docs/.vitepress/dist',
  android: {
    allowMixedContent: false
  }
}

export default config
