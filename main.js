const { app, BrowserWindow, ipcMain, dialog, Menu, Tray, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto'); // Native encryption library

app.disableHardwareAcceleration();

let mainWindow;
let tray;
let isQuiting = false;

function getQuickNotePath() {
    return path.join(app.getPath('documents'), 'quicknote.txt');
}

function getNotesFilePath() {
    return path.join(app.getPath('userData'), 'notes.json');
}

const settingsFilePath = path.join(app.getPath('userData'), 'settings.json');

function readNotes() {
    const notesFilePath = getNotesFilePath();
    if (!fs.existsSync(notesFilePath)) return [];
    try {
        const data = fs.readFileSync(notesFilePath, 'utf-8');
        if (!data.trim()) return [];
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading notes:', error);
        return [];
    }
}

function writeNotes(notes) {
    const notesFilePath = getNotesFilePath();
    fs.writeFileSync(notesFilePath, JSON.stringify(notes, null, 2), 'utf-8');
}

function readSettings() {
    if (!fs.existsSync(settingsFilePath)) return { fontSize: 16 };
    const raw = fs.readFileSync(settingsFilePath, 'utf-8');
    return JSON.parse(raw);
}

function writeSettings(settings) {
    fs.writeFileSync(settingsFilePath, JSON.stringify(settings, null, 2), 'utf-8');
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 650,
        title: 'Quick Note Taker',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('index.html');

    mainWindow.on('close', (event) => {
        if (!isQuiting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
}

function createAppMenu() {
    const menuTemplate = [{
            label: 'File',
            submenu: [{
                    label: 'New Note',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => { if (mainWindow) mainWindow.webContents.send('menu-new-note'); }
                },
                {
                    label: 'Open File',
                    accelerator: 'CmdOrCtrl+O',
                    click: () => { if (mainWindow) mainWindow.webContents.send('menu-open-file'); }
                },
                {
                    label: 'Save',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => { if (mainWindow) mainWindow.webContents.send('menu-save'); }
                },
                {
                    label: 'Save As',
                    accelerator: 'CmdOrCtrl+Shift+S',
                    click: () => { if (mainWindow) mainWindow.webContents.send('menu-save-as'); }
                },
                { type: 'separator' },
                {
                    label: 'Quit',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => { isQuiting = true;
                        app.quit(); }
                }
            ]
        },
        {
            label: 'Help',
            submenu: [{
                label: 'Keyboard Shortcuts',
                accelerator: 'CmdOrCtrl+H',
                click: () => { if (mainWindow) mainWindow.webContents.send('menu-shortcuts'); }
            }]
        }
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
}

function createTray() {
    const iconPath = path.join(__dirname, 'assets', 'icon.png');
    let icon = nativeImage.createFromPath(iconPath);

    if (icon.isEmpty()) {
        console.log('Tray icon not found. Customizing fallbacks...');
    } else {
        icon = icon.resize({ width: 16, height: 16 });
        tray = new Tray(icon);
        tray.setToolTip('Quick Note Taker');
        const trayMenu = Menu.buildFromTemplate([
            { label: 'Show Quick Note Taker', click: () => { mainWindow.show();
                    mainWindow.focus(); } },
            { label: 'Hide Quick Note Taker', click: () => { mainWindow.hide(); } },
            { type: 'separator' },
            { label: 'Quit', click: () => { isQuiting = true;
                    app.quit(); } }
        ]);
        tray.setContextMenu(trayMenu);
        tray.on('click', () => {
            if (mainWindow.isVisible()) { mainWindow.hide(); } else { mainWindow.show();
                mainWindow.focus(); }
        });
    }
}

app.whenReady().then(() => {
    createWindow();
    createAppMenu();
    createTray();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
        else mainWindow.show();
    });
});

app.on('before-quit', () => { isQuiting = true; });
app.on('window-all-closed', () => {});

// ─── IPC HANDLERS ──────────────────────────────────────────────

ipcMain.handle('save-note', async(event, text) => {
    const filePath = getQuickNotePath();
    fs.writeFileSync(filePath, text, 'utf-8');
    return { success: true, filePath: filePath };
});

ipcMain.handle('load-note', async() => {
    const filePath = getQuickNotePath();
    if (fs.existsSync(filePath)) {
        const text = fs.readFileSync(filePath, 'utf-8');
        return { success: true, text: text, filePath: filePath };
    }
    return { success: false, text: '', filePath: filePath };
});

ipcMain.handle('save-as', async(event, text) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: 'mynote.txt',
        filters: [{ name: 'Text Files', extensions: ['txt'] }]
    });
    if (result.canceled || !result.filePath) return { success: false };
    fs.writeFileSync(result.filePath, text, 'utf-8');
    return { success: true, filePath: result.filePath };
});

ipcMain.handle('new-note', async(event, hasUnsavedChanges) => {
    if (!hasUnsavedChanges) return { proceed: true };
    const result = await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Cancel', 'Discard Changes'],
        defaultId: 0,
        cancelId: 0,
        title: 'Unsaved Changes',
        message: 'You have unsaved changes.',
        detail: 'Do you want to discard them?'
    });
    return { proceed: result.response === 1 };
});

ipcMain.handle('open-file', async() => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [{ name: 'Text Files', extensions: ['txt'] }]
    });
    if (result.canceled || result.filePaths.length === 0) return { success: false };
    const filePath = result.filePaths[0];
    const text = fs.readFileSync(filePath, 'utf-8');
    return { success: true, text: text, filePath: filePath, fileName: path.basename(filePath, '.txt') };
});

ipcMain.handle('smart-save', async(event, text, filePath) => {
    const targetPath = filePath || getQuickNotePath();
    fs.writeFileSync(targetPath, text, 'utf-8');
    return { success: true, filePath: targetPath };
});

ipcMain.handle('get-notes', async() => {
    return { success: true, notes: readNotes() };
});

ipcMain.handle('save-json-note', async(event, note) => {
    const notes = readNotes();
    const now = new Date().toISOString();

    const noteToSave = {
        id: note.id || Date.now().toString(),
        title: note.title || 'Untitled Note',
        content: note.content || '',
        category: note.category || '',
        pinned: note.pinned || false,
        deleted: note.deleted || false,
        isLocked: note.isLocked || false,
        createdAt: note.createdAt || now,
        updatedAt: now
    };

    const existingIndex = notes.findIndex((item) => item.id === noteToSave.id);
    if (existingIndex >= 0) {
        noteToSave.pinned = notes[existingIndex].pinned || false;
        noteToSave.deleted = notes[existingIndex].deleted || false;
        noteToSave.isLocked = notes[existingIndex].isLocked || false;
        noteToSave.createdAt = notes[existingIndex].createdAt;
        notes[existingIndex] = noteToSave;
    } else {
        notes.unshift(noteToSave);
    }

    writeNotes(notes);
    return { success: true, note: noteToSave, notes: notes };
});

// FEATURE: Note soft delete (Trash Bin system)
ipcMain.handle('delete-json-note', async(event, noteId) => {
    const notes = readNotes();
    const index = notes.findIndex((note) => note.id === noteId);
    if (index !== -1) {
        notes[index].deleted = true;
    }
    writeNotes(notes);
    return { success: true, notes: notes };
});

ipcMain.handle('restore-json-note', async(event, noteId) => {
    const notes = readNotes();
    const index = notes.findIndex((note) => note.id === noteId);
    if (index !== -1) {
        notes[index].deleted = false;
    }
    writeNotes(notes);
    return { success: true, notes: notes };
});

ipcMain.handle('permanent-delete-json-note', async(event, noteId) => {
    const notes = readNotes();
    const updatedNotes = notes.filter((note) => note.id !== noteId);
    writeNotes(updatedNotes);
    return { success: true, notes: updatedNotes };
});

ipcMain.handle('delete-all-notes', async() => {
    writeNotes([]);
    const quickNotePath = getQuickNotePath();
    if (fs.existsSync(quickNotePath)) fs.unlinkSync(quickNotePath);
    return { success: true };
});

ipcMain.handle('toggle-pin', async(event, id) => {
    const notes = readNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) return { success: false };
    notes[index].pinned = !notes[index].pinned;
    writeNotes(notes);
    return { success: true, pinned: notes[index].pinned };
});

ipcMain.handle('get-settings', async() => { return readSettings(); });

ipcMain.handle('save-settings', async(event, settings) => {
    const current = readSettings();
    const updated = {...current, ...settings };
    writeSettings(updated);
    return { success: true };
});

// FEATURE: Export note as a PDF file
ipcMain.handle('export-to-pdf', async(event) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: 'note-export.pdf',
        filters: [{ name: 'PDF Documents', extensions: ['pdf'] }]
    });
    if (result.canceled || !result.filePath) return { success: false };

    try {
        const data = await mainWindow.webContents.printToPDF({
            printBackground: true,
            margins: { top: 0, bottom: 0, left: 0, right: 0 }
        });
        fs.writeFileSync(result.filePath, data);
        return { success: true, filePath: result.filePath };
    } catch (err) {
        return { success: false, error: err.message };
    }
});

// FEATURE: Password protection cryptography mechanics
ipcMain.handle('encrypt-text', async(event, text, password) => {
    try {
        const key = crypto.createHash('sha256').update(password).digest();
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    } catch (e) {
        return text;
    }
});

ipcMain.handle('decrypt-text', async(event, encryptedText, password) => {
    try {
        const parts = encryptedText.split(':');
        const iv = Buffer.from(parts.shift(), 'hex');
        const encrypted = parts.join(':');
        const key = crypto.createHash('sha256').update(password).digest();
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (e) {
        return null; // Signals verification failure
    }
});