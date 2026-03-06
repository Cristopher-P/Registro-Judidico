const { app, BrowserWindow } = require('electron');
const path = require('path');
process.env.USER_DATA_PATH = app.getPath('userData');
require('./backend/server.js');
let mainWindow;
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        },
        autoHideMenuBar: true,
        icon: path.join(__dirname, 'frontend/favicon.ico')
    });
    mainWindow.loadURL('http://localhost:3000/');
    mainWindow.webContents.on('did-fail-load', () => {
        setTimeout(() => {
            mainWindow.loadURL('http://localhost:3000/');
        }, 1000);
    });
}
app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
