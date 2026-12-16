const { app, BrowserWindow, WebContentsView, ipcMain, session, Notification } = require('electron');
const path = require('path');
const fs = require('fs');

let win;
const accounts = new Map();
let activeId = null;
const TOOLBAR_HEIGHT = 72;
const SIDEBAR_WIDTH = 252;
const accountsFile = () => path.join(app.getPath('userData'), 'accounts.json');

// Remove apenas o identificador do Electron do User-Agent padrão.
// Mantém a versão real do Chromium incluída no Electron, evitando informar
// ao WhatsApp uma versão inventada ou desatualizada do Chrome.
const whatsappUserAgent = app.userAgentFallback.replace(/\\sElectron\\/[^\\s]+/g, '');

function saveAccounts() {
  try {
    fs.writeFileSync(accountsFile(), JSON.stringify([...accounts.values()].map(a => ({ id: a.id, name: a.name })), null, 2));
  } catch (error) { console.error('Could not save accounts:', error); }
}
function makeId() { return `wa-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`; }
function sendState() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('accounts:update', {
    accounts: [...accounts.values()].map(a => ({ id: a.id, name: a.name, unread: a.unread, title: a.title })),
    activeId
  });
}
function resizeViews() {
  if (!win) return;
  const [width, height] = win.getContentSize();
  for (const a of accounts.values()) {
    a.view.setBounds({ x: SIDEBAR_WIDTH, y: TOOLBAR_HEIGHT, width: Math.max(0, width - SIDEBAR_WIDTH), height: Math.max(0, height - TOOLBAR_HEIGHT) });
  }
}
function activate(id) {
  if (!accounts.has(id)) return;
  for (const a of accounts.values()) a.view.setVisible(a.id === id);
  activeId = id;
  accounts.get(id).unread = 0;
  sendState();
}
function addAccount(name = '', savedId = null) {
  const id = savedId || makeId();
  const ses = session.fromPartition(`persist:${id}`);
  ses.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(['notifications', 'media', 'microphone', 'camera', 'clipboard-read'].includes(permission));
  });
  const view = new WebContentsView({ webPreferences: { session: ses, contextIsolation: true, nodeIntegration: false, sandbox: true } });
  // O WhatsApp Web bloqueia alguns navegadores que se identificam como Electron.
  // Usamos o Chromium real empacotado no aplicativo, sem o sufixo Electron.
  view.webContents.setUserAgent(whatsappUserAgent);
  const account = { id, name: name.trim() || `WhatsApp ${accounts.size + 1}`, unread: 0, title: 'WhatsApp', view };
  accounts.set(id, account);
  win.contentView.addChildView(view);
  view.setBounds({ x: SIDEBAR_WIDTH, y: TOOLBAR_HEIGHT, width: 800, height: 600 });
  view.setVisible(false);
  view.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://web.whatsapp.com/')) view.webContents.loadURL(url);
    return { action: 'deny' };
  });
  view.webContents.on('page-title-updated', (_event, title) => {
    account.title = title || 'WhatsApp';
    const match = account.title.match(/\\((\\d{1,4})\\)/);
    const count = match ? Number(match[1]) : 0;
    if (count > account.unread && activeId !== id) {
      account.unread = count;
      if (Notification.isSupported()) new Notification({ title: account.name, body: 'Você tem novas mensagens no WhatsApp.' }).show();
      win?.flashFrame(true);
    } else account.unread = activeId === id ? 0 : count;
    sendState();
  });
  view.webContents.on('did-fail-load', (_event, code, description, url) => {
    if (code !== -3) win?.webContents.send('account:error', { id, message: `Não foi possível carregar ${url}: ${description}` });
  });
  view.webContents.loadURL('https://web.whatsapp.com/');
  activate(id);
  resizeViews();
  sendState();
  saveAccounts();
  return id;
}
function createWindow() {
  win = new BrowserWindow({
    width: 1480, height: 920, minWidth: 1050, minHeight: 650,
    title: 'WhatsApp MultiDesk', backgroundColor: '#101b22',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('resize', resizeViews);
  win.on('closed', () => { win = null; });
  win.webContents.once('did-finish-load', () => {
    let saved = [];
    try { saved = JSON.parse(fs.readFileSync(accountsFile(), 'utf8')); } catch {}
    if (Array.isArray(saved) && saved.length) {
      saved.forEach(item => addAccount(item.name, item.id));
      const first = accounts.keys().next().value;
      if (first) activate(first);
    } else addAccount('WhatsApp 1');
    sendState();
  });
}
app.whenReady().then(createWindow);
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
ipcMain.handle('accounts:add', (_event, name) => addAccount(name));
ipcMain.on('accounts:activate', (_event, id) => activate(id));
ipcMain.on('accounts:rename', (_event, { id, name }) => {
  if (accounts.has(id) && name.trim()) { accounts.get(id).name = name.trim(); saveAccounts(); sendState(); }
});
ipcMain.on('accounts:close', (_event, id) => {
  const a = accounts.get(id);
  if (!a) return;
  win.contentView.removeChildView(a.view);
  a.view.webContents.close();
  accounts.delete(id);
  if (activeId === id) {
    activeId = null;
    const next = accounts.keys().next().value;
    if (next) activate(next);
  }
  saveAccounts();
  sendState();
});
ipcMain.on('accounts:reload', (_event, id) => accounts.get(id)?.view.webContents.reload());
ipcMain.on('accounts:back', (_event, id) => accounts.get(id)?.view.webContents.goBack());
ipcMain.on('accounts:forward', (_event, id) => accounts.get(id)?.view.webContents.goForward());
