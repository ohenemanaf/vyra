import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from 'electron';
import { runInitWorkspace, slugifyName } from '../cli/core.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;

function createApplicationMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: 'File',
      submenu: [isMac ? { role: 'close' } : { role: 'quit' }],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'zoom' }],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const iconPath = path.resolve(__dirname, '../build/icon.png');
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1080,
    minHeight: 700,
    title: 'VYRA — Design. Define. Develop.',
    backgroundColor: '#F9F9F8',
    show: false,
    ...(fs.existsSync(iconPath) ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  const devUrl = process.env.VYRA_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.resolve(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.handle('vyra:init-workspace', async (_event, payload) => {
    const configJson = typeof payload?.configJson === 'string' ? payload.configJson : '';
    const projectName = typeof payload?.projectName === 'string' ? payload.projectName : 'My VYRA Project';

    const result = await dialog.showOpenDialog(mainWindow ?? undefined, {
      title: 'Choose destination folder for your VYRA workspace',
      properties: ['openDirectory', 'createDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { ok: false, canceled: true };
    }

    const parentDir = result.filePaths[0];
    const targetDir = path.join(parentDir, slugifyName(projectName));
    const tempConfigPath = path.join(os.tmpdir(), `vyra-init-${Date.now()}.json`);

    try {
      fs.writeFileSync(tempConfigPath, configJson, 'utf8');
      const res = runInitWorkspace({
        configPath: tempConfigPath,
        targetDir,
        projectName,
        force: true,
      });
      return {
        ok: true,
        canceled: false,
        dir: res.dir,
        written: res.written,
        skipped: res.skipped,
      };
    } catch (err) {
      return {
        ok: false,
        canceled: false,
        error: err instanceof Error ? err.message : String(err),
      };
    } finally {
      if (fs.existsSync(tempConfigPath)) {
        fs.unlinkSync(tempConfigPath);
      }
    }
  });

  ipcMain.handle('vyra:save-file', async (_event, payload) => {
    const defaultFilename =
      typeof payload?.defaultFilename === 'string' ? payload.defaultFilename : 'vyra-output.txt';
    const content = typeof payload?.content === 'string' ? payload.content : '';

    const result = await dialog.showSaveDialog(mainWindow ?? undefined, {
      defaultPath: defaultFilename,
    });

    if (result.canceled || !result.filePath) {
      return { ok: false, canceled: true };
    }

    fs.writeFileSync(result.filePath, content, 'utf8');
    return { ok: true, canceled: false, path: result.filePath };
  });

  ipcMain.handle('vyra:open-config', async () => {
    const result = await dialog.showOpenDialog(mainWindow ?? undefined, {
      title: 'Open vyra.json configuration',
      properties: ['openFile'],
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { ok: false, canceled: true };
    }

    const filePath = result.filePaths[0];
    const content = fs.readFileSync(filePath, 'utf8');
    return { ok: true, canceled: false, path: filePath, content };
  });

  ipcMain.handle('vyra:reveal-path', async (_event, targetPath) => {
    if (typeof targetPath !== 'string' || !fs.existsSync(targetPath)) {
      return { ok: false };
    }
    const err = await shell.openPath(targetPath);
    return { ok: err === '' };
  });
}

app.whenReady().then(() => {
  createApplicationMenu();
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
