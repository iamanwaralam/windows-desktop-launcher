// Shared types for the application

export interface WindowAPI {
  minimizeWindow: () => void
  maximizeWindow: () => void
  closeWindow: () => void
  quitApp: () => void
  getApps: () => Promise<WindowsAppEntry[]>
  launchApp: (appPath: string) => Promise<LaunchAppResult>
  getSystemStats: () => Promise<SystemStats>
  extractIcon: (appPath: string) => Promise<ExtractIconResult>
}

export interface WindowsAppEntry {
  name: string
  path: string
  target?: string
  args?: string
  workingDirectory?: string
  iconLocation?: string
}

export interface LaunchAppResult {
  success: boolean
  path?: string
  error?: string
  mocked?: boolean
}

export interface SystemStats {
  platform: string
  cpuPercent: number
  ram: {
    total: number
    free: number
    used: number
    usedPercent: number
  }
  uptime: number
  mocked?: boolean
}

export interface ExtractIconResult {
  path: string
  icon: string | null
  mocked?: boolean
}

declare global {
  interface Window {
    api: WindowAPI
  }
}

export interface AppState {
  // Add your app state types here
}

export interface ElectronStoreSchema {
  // Add your electron-store schema here
}
