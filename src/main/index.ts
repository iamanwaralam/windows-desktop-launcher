import { app, shell, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { execFile } from 'child_process'
import os from 'os'
import { promisify } from 'util'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import Store from 'electron-store'
import electronUpdater from 'electron-updater'

// Initialize electron-store
const store = new Store()
const { autoUpdater } = electronUpdater
const execFileAsync = promisify(execFile)
const useWindowsIntegration = process.platform === 'win32' && !is.dev

interface WindowsAppEntry {
  name: string
  path: string
  target?: string
  args?: string
  workingDirectory?: string
  iconLocation?: string
}

interface CpuSnapshot {
  idle: number
  total: number
}

let previousCpuSnapshot = getCpuSnapshot()

const mockApps: WindowsAppEntry[] = [
  {
    name: 'File Explorer',
    path: 'mock://file-explorer',
    target: 'explorer.exe',
    iconLocation: 'explorer.exe,0'
  },
  {
    name: 'Microsoft Edge',
    path: 'mock://edge',
    target: 'msedge.exe',
    iconLocation: 'msedge.exe,0'
  },
  {
    name: 'Settings',
    path: 'mock://settings',
    target: 'ms-settings:',
    iconLocation: 'SystemSettings.exe,0'
  }
]

function getCpuSnapshot(): CpuSnapshot {
  return os.cpus().reduce(
    (snapshot, cpu) => {
      const total = Object.values(cpu.times).reduce((sum, time) => sum + time, 0)
      snapshot.idle += cpu.times.idle
      snapshot.total += total
      return snapshot
    },
    { idle: 0, total: 0 }
  )
}

function getCpuUsagePercent(): number {
  const nextSnapshot = getCpuSnapshot()
  const idleDelta = nextSnapshot.idle - previousCpuSnapshot.idle
  const totalDelta = nextSnapshot.total - previousCpuSnapshot.total
  previousCpuSnapshot = nextSnapshot

  if (totalDelta <= 0) return 0

  return Math.round((1 - idleDelta / totalDelta) * 100)
}

function getSystemStats() {
  const totalMemory = os.totalmem()
  const freeMemory = os.freemem()
  const usedMemory = totalMemory - freeMemory

  return {
    platform: process.platform,
    cpuPercent: getCpuUsagePercent(),
    ram: {
      total: totalMemory,
      free: freeMemory,
      used: usedMemory,
      usedPercent: Math.round((usedMemory / totalMemory) * 100)
    },
    uptime: os.uptime()
  }
}

async function scanWindowsStartMenuApps(): Promise<WindowsAppEntry[]> {
  const script = `
    $paths = @(
      "$env:ProgramData\\Microsoft\\Windows\\Start Menu\\Programs",
      "$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs"
    )
    $shell = New-Object -ComObject WScript.Shell
    Get-ChildItem -Path $paths -Filter *.lnk -Recurse -ErrorAction SilentlyContinue |
      ForEach-Object {
        $shortcut = $shell.CreateShortcut($_.FullName)
        [PSCustomObject]@{
          name = $_.BaseName
          path = $_.FullName
          target = $shortcut.TargetPath
          args = $shortcut.Arguments
          workingDirectory = $shortcut.WorkingDirectory
          iconLocation = $shortcut.IconLocation
        }
      } |
      Sort-Object name |
      ConvertTo-Json -Depth 3
  `

  const { stdout } = await execFileAsync('powershell.exe', [
    '-NoProfile',
    '-ExecutionPolicy',
    'Bypass',
    '-Command',
    script
  ])

  if (!stdout.trim()) return []

  const parsedApps = JSON.parse(stdout) as WindowsAppEntry[] | WindowsAppEntry
  return Array.isArray(parsedApps) ? parsedApps : [parsedApps]
}

function registerWindowsIntegrationHandlers(): void {
  ipcMain.handle('get-apps', async () => {
    if (!useWindowsIntegration) return mockApps

    return scanWindowsStartMenuApps()
  })

  ipcMain.handle('launch-app', async (_, appPath: string) => {
    if (!useWindowsIntegration) {
      return { success: true, mocked: true, path: appPath }
    }

    const errorMessage = await shell.openPath(appPath)
    return {
      success: errorMessage.length === 0,
      error: errorMessage || undefined
    }
  })

  ipcMain.handle('get-system-stats', async () => {
    if (!useWindowsIntegration) {
      return {
        platform: process.platform,
        cpuPercent: 24,
        ram: {
          total: 16 * 1024 * 1024 * 1024,
          free: 9 * 1024 * 1024 * 1024,
          used: 7 * 1024 * 1024 * 1024,
          usedPercent: 44
        },
        uptime: 123456,
        mocked: true
      }
    }

    return getSystemStats()
  })

  ipcMain.handle('extract-icon', async (_, appPath: string) => {
    if (!useWindowsIntegration) {
      return {
        path: appPath,
        icon: null,
        mocked: true
      }
    }

    const icon = await app.getFileIcon(appPath, { size: 'large' })
    return {
      path: appPath,
      icon: icon.toDataURL()
    }
  })
}

function configureAutoUpdater(): void {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  if (!is.dev) {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error('Auto-update check failed:', error)
    })
  }
}

function createWindow(): void {
  // Create the browser window with frameless and transparent configuration
  const mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    show: false,
    frame: false, // Frameless window
    transparent: true, // Transparent background
    resizable: false,
    fullscreen: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // Load the renderer
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Create system tray for Windows
let tray: Tray | null = null

function createTray(): void {
  // Create a simple tray icon (16x16 transparent)
  const icon = nativeImage.createEmpty()
  
  tray = new Tray(icon)
  tray.setToolTip('Windows Desktop Launcher')
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Launcher',
      click: () => {
        const windows = BrowserWindow.getAllWindows()
        if (windows.length > 0) {
          windows[0].show()
          windows[0].focus()
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit()
      }
    }
  ])
  
  tray.setContextMenu(contextMenu)
  
  // Double-click to show window
  tray.on('double-click', () => {
    const windows = BrowserWindow.getAllWindows()
    if (windows.length > 0) {
      windows[0].show()
      windows[0].focus()
    }
  })
}

// Handle window controls from renderer
ipcMain.on('window-minimize', () => {
  BrowserWindow.getFocusedWindow()?.minimize()
})

ipcMain.on('window-maximize', () => {
  const win = BrowserWindow.getFocusedWindow()
  if (win?.isMaximized()) {
    win.unmaximize()
  } else {
    win?.maximize()
  }
})

ipcMain.on('window-close', () => {
  BrowserWindow.getFocusedWindow()?.close()
})

ipcMain.on('window-quit', () => {
  app.quit()
})

// App lifecycle
app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.windows.desktop.launcher')
  registerWindowsIntegrationHandlers()
  configureAutoUpdater()

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()
  
  // Create system tray on Windows
  if (process.platform === 'win32') {
    createTray()
  }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

export { store }
