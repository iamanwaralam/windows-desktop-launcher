import { contextBridge, ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
  // Window controls
  minimizeWindow: (): void => {
    ipcRenderer.send('window-minimize')
  },
  maximizeWindow: (): void => {
    ipcRenderer.send('window-maximize')
  },
  closeWindow: (): void => {
    ipcRenderer.send('window-close')
  },
  quitApp: (): void => {
    ipcRenderer.send('window-quit')
  },
  getApps: () => {
    return ipcRenderer.invoke('get-apps')
  },
  launchApp: (appPath: string) => {
    return ipcRenderer.invoke('launch-app', appPath)
  },
  getSystemStats: () => {
    return ipcRenderer.invoke('get-system-stats')
  },
  extractIcon: (appPath: string) => {
    return ipcRenderer.invoke('extract-icon', appPath)
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api
}
