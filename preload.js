const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    saveNote: (text) => ipcRenderer.invoke('save-note', text),
    loadNote: () => ipcRenderer.invoke('load-note'),

    saveAs: (text) => ipcRenderer.invoke('save-as', text),
    newNote: (hasUnsavedChanges) => ipcRenderer.invoke('new-note', hasUnsavedChanges),
    openFile: () => ipcRenderer.invoke('open-file'),
    smartSave: (text, filePath) => ipcRenderer.invoke('smart-save', text, filePath),

    getNotes: () => ipcRenderer.invoke('get-notes'),
    saveJsonNote: (note) => ipcRenderer.invoke('save-json-note', note),
    deleteJsonNote: (noteId) => ipcRenderer.invoke('delete-json-note', noteId),
    deleteAllNotes: () => ipcRenderer.invoke('delete-all-notes'),

    togglePin: (id) => ipcRenderer.invoke('toggle-pin', id),
    getSettings: () => ipcRenderer.invoke('get-settings'),
    saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

    // NEW FEATURES BRIDGE
    restoreJsonNote: (noteId) => ipcRenderer.invoke('restore-json-note', noteId),
    permanentDeleteJsonNote: (noteId) => ipcRenderer.invoke('permanent-delete-json-note', noteId),
    exportToPDF: () => ipcRenderer.invoke('export-to-pdf'),
    encryptText: (text, password) => ipcRenderer.invoke('encrypt-text', text, password),
    decryptText: (encryptedText, password) => ipcRenderer.invoke('decrypt-text', encryptedText, password),

    onMenuAction: (channel, callback) => {
        const validChannels = [
            'menu-new-note',
            'menu-open-file',
            'menu-save',
            'menu-save-as',
            'menu-shortcuts' // Added hook
        ];

        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, callback);
        }
    }
});