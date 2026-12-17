// Globos — desktop shell (Electron main process)
// Everything the window can do on your computer goes through the small, explicit API in preload.js.
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, safeStorage, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const fss = require('fs');

const isMac = process.platform === 'darwin';
const SETTINGS = () => path.join(app.getPath('userData'), 'settings.json');
let win = null;
let pendingOpen = null;          // a file to open once the window is ready (double-click on a .glbs)
let allowClose = false;

// ---------------------------------------------------------------- settings (recent files, AI key)
async function readSettings() { try { return JSON.parse(await fs.readFile(SETTINGS(), 'utf8')); } catch { return {}; } }
async function writeSettings(s) { await fs.mkdir(path.dirname(SETTINGS()), { recursive: true }); await fs.writeFile(SETTINGS(), JSON.stringify(s, null, 2)); }
async function addRecent(file) {
  const s = await readSettings();
  s.recent = [file, ...(s.recent || []).filter(f => f !== file)].slice(0, 10);
  await writeSettings(s); app.addRecentDocument(file); buildMenu(s.recent);
}

// ---------------------------------------------------------------- window
function createWindow() {
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1600, height: 1000, minWidth: 1100, minHeight: 700,
    title: 'Globos', backgroundColor: '#111216', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { win.show(); if (pendingOpen) { win.webContents.send('file:open-path', pendingOpen); pendingOpen = null; } });
  // links open in the real browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  // ask before closing with unsaved work
  win.on('close', e => { if (allowClose) return; e.preventDefault(); win.webContents.send('app:request-close'); });
  win.on('closed', () => { win = null; });
}

// ---------------------------------------------------------------- menu
function send(ch, ...a) { if (win) win.webContents.send(ch, ...a); }
function buildMenu(recent = []) {
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { label: 'Archivo', submenu: [
      { label: 'Nuevo', accelerator: 'CmdOrCtrl+N', click: () => send('menu', 'new') },
      { label: 'Abrir…', accelerator: 'CmdOrCtrl+O', click: () => send('menu', 'open') },
      { label: 'Abrir reciente', submenu: recent.length ? [...recent.map(f => ({ label: f, click: () => send('file:open-path', f) })), { type: 'separator' }, { label: 'Borrar lista', click: async () => { const s = await readSettings(); s.recent = []; await writeSettings(s); app.clearRecentDocuments(); buildMenu([]); } }] : [{ label: 'Nada todavía', enabled: false }] },
      { type: 'separator' },
      { label: 'Guardar', accelerator: 'CmdOrCtrl+S', click: () => send('menu', 'save') },
      { label: 'Guardar como…', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('menu', 'saveAs') },
      { type: 'separator' },
      { label: 'Agregar imágenes…', accelerator: 'CmdOrCtrl+I', click: () => send('menu', 'addImages') },
      { label: 'Exportar…', accelerator: 'CmdOrCtrl+E', click: () => send('menu', 'export') },
      { type: 'separator' },
      isMac ? { role: 'close', label: 'Cerrar ventana' } : { role: 'quit', label: 'Salir' },
    ] },
    { label: 'Editar', submenu: [
      { label: 'Deshacer', accelerator: 'CmdOrCtrl+Z', click: () => send('menu', 'undo') },
      { label: 'Rehacer', accelerator: isMac ? 'Cmd+Shift+Z' : 'Ctrl+Y', click: () => send('menu', 'redo') },
      { type: 'separator' },
      { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Pegar' },
      { role: 'selectAll', label: 'Seleccionar todo' },
    ] },
    { label: 'Ver', submenu: [
      { label: 'Ajustar al ancho', accelerator: 'CmdOrCtrl+0', click: () => send('menu', 'fit') },
      { type: 'separator' },
      { role: 'togglefullscreen', label: 'Pantalla completa' },
      { role: 'toggleDevTools', label: 'Herramientas de desarrollo' },
    ] },
    { label: 'Ayuda', submenu: [
      { label: 'Conectar IA (Claude, Gemini o ChatGPT)…', click: () => send('menu', 'aiSettings') },
      { label: 'Código fuente en GitHub', click: () => shell.openExternal('https://github.com/aranzaisea/globos-studio') },
      { label: 'Formato de archivo .glbs', click: () => shell.openExternal('https://github.com/aranzaisea/globos-studio/blob/main/docs/FORMATO.md') },
    ] },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---------------------------------------------------------------- files
const FILTER = [{ name: 'Proyecto de Globos', extensions: ['glbs', 'globos'] }];
ipcMain.handle('file:open-dialog', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Abrir proyecto', filters: FILTER, properties: ['openFile'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('file:save-dialog', async (_e, suggested) => {
  const r = await dialog.showSaveDialog(win, { title: 'Guardar proyecto', defaultPath: suggested || 'Sin título.glbs', filters: FILTER });
  if (r.canceled || !r.filePath) return null;
  return /\.glbs$/i.test(r.filePath) ? r.filePath : r.filePath.replace(/\.globos$/i, '') + '.glbs';
});
ipcMain.handle('file:read', async (_e, file) => {
  const buf = await fs.readFile(file); await addRecent(file);
  return { name: path.basename(file), data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
});
ipcMain.handle('file:write', async (_e, file, data) => {
  // write to a temp file first and swap it in: a crash mid-save never leaves a half-written project
  const tmp = file + '.tmp-' + process.pid;
  await fs.writeFile(tmp, Buffer.from(data));
  await fs.rename(tmp, file);
  await addRecent(file);
  return true;
});
ipcMain.handle('file:export', async (_e, suggested, data) => {
  const ext = path.extname(suggested).slice(1) || 'zip';
  const r = await dialog.showSaveDialog(win, { title: 'Exportar', defaultPath: suggested, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) return false;
  await fs.writeFile(r.filePath, Buffer.from(data)); return true;
});
ipcMain.on('win:title', (_e, t) => { if (win) win.setTitle(t); });
ipcMain.on('win:edited', (_e, dirty, file) => { if (win && isMac) { win.setDocumentEdited(!!dirty); if (file) win.setRepresentedFilename(file); } });
ipcMain.on('app:confirm-close', () => { allowClose = true; if (win) win.close(); });

// ---------------------------------------------------------------- optional AI: your own key for Claude, Gemini or ChatGPT
// The key is encrypted by the operating system (safeStorage) and only ever sent to the provider you chose.
const AI_DEFAULT = { anthropic: 'claude-sonnet-5-5', gemini: 'gemini-flash-latest', openai: 'gpt-5.6-sol' };
ipcMain.handle('ai:status', async () => { const s = await readSettings(); const p = s.aiProvider || 'anthropic'; return { hasKey: !!s.aiKey, provider: p, model: s.aiModel || AI_DEFAULT[p] }; });
ipcMain.handle('ai:set-key', async (_e, key, model, provider) => {
  const s = await readSettings();
  if (!key) delete s.aiKey;
  else s.aiKey = safeStorage.isEncryptionAvailable() ? 'enc:' + safeStorage.encryptString(key).toString('base64') : 'raw:' + key;
  if (provider) s.aiProvider = provider;
  if (model) s.aiModel = model;
  await writeSettings(s); return true;
});
async function aiKey() {
  const s = await readSettings(); if (!s.aiKey) return null;
  if (s.aiKey.startsWith('enc:')) return safeStorage.decryptString(Buffer.from(s.aiKey.slice(4), 'base64'));
  return s.aiKey.slice(4);
}
ipcMain.handle('ai:ask', async (_e, prompt) => {
  const key = await aiKey(); if (!key) return { error: 'no_key' };
  const s = await readSettings(); const provider = s.aiProvider || 'anthropic', model = s.aiModel || AI_DEFAULT[provider];
  let url, headers, body;
  if (provider === 'anthropic') {
    url = 'https://api.anthropic.com/v1/messages';
    headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' };
    body = { model, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] };
  } else if (provider === 'gemini') {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    headers = { 'content-type': 'application/json', 'x-goog-api-key': key };
    body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } };
  } else {
    url = 'https://api.openai.com/v1/chat/completions';
    headers = { 'content-type': 'application/json', authorization: 'Bearer ' + key };
    body = { model, messages: [{ role: 'user', content: prompt }] };
  }
  try {
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const er = j.error || {}; return { error: r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'rate_limited' : r.status === 404 ? 'bad_model' : 'http_' + r.status, message: er.message || '' }; }
    if (provider === 'anthropic') return { text: (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('') };
    if (provider === 'gemini') return { text: (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join('') };
    return { text: (((j.choices || [])[0] || {}).message || {}).content || '' };
  } catch (e) { return { error: 'network', message: String(e) }; }
});

// ---------------------------------------------------------------- app lifecycle
const fileArg = argv => argv.find(a => /\.(glbs|globos)$/i.test(a) && fss.existsSync(a));
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_e, argv) => { const f = fileArg(argv); if (win) { if (win.isMinimized()) win.restore(); win.focus(); if (f) send('file:open-path', f); } });
  app.on('open-file', (e, f) => { e.preventDefault(); if (win) send('file:open-path', f); else pendingOpen = f; }); // macOS double-click
  app.whenReady().then(async () => {
    pendingOpen = pendingOpen || fileArg(process.argv);
    buildMenu((await readSettings()).recent || []);
    createWindow();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on('window-all-closed', () => { if (!isMac) app.quit(); });
}
