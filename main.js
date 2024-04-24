import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

import { install, exec } from './njre-wrapper.js';


import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));


let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        title: "My Electron App",
        width: 1200,
        height: 600,
        webPreferences: {
            preload: `${__dirname}/preload.js`,
            spellcheck: false
        }
    });
    mainWindow.loadFile('index.html');
    mainWindow.removeMenu();
    mainWindow.webContents.openDevTools();
}
app.whenReady().then( ()=> {
    createWindow()
});
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});









 ipcMain.on('checkword', async (event, selectedWord) => {
    console.log(`Received selected text: ${selectedWord}`);
    const suggestions = await nodehun.suggest(selectedWord)
    console.log(suggestions)
    event.returnValue = {  suggestions : suggestions }   
});




ipcMain.on('checktext', async (event, text) => {
    lt.check(text, 'en-US').then( misspelledWords => {
        const results = misspelledWords.map(match => {
            const wrongWord = text.substring(match.offset, match.offset + match.length);
            return {
                ...match,
                wrongWord, // Füge das fehlerhafte Wort hinzu
            };
        });
        event.returnValue =  results ;
    })
});








// Pfad zum LanguageTool JAR
const languageToolJarPath = path.join('LanguageTool-6.3', 'languagetool-server.jar');



// Installieren und verwenden einer spezifischen Java-Version, z.B. Java 11
install('11').then(() => {
    // LanguageTool Server starten
    exec([
      '-cp', languageToolJarPath,
      'org.languagetool.server.HTTPServer',
      '--port', '8081'
    ]).then(result => {
      console.log('LanguageTool server started successfully');
      console.log('Output:', result.stdout);
    }).catch(err => {
      console.error('Error starting LanguageTool server:', err);
    });
  }).catch(err => {
    console.error('Error installing Java:', err);
  });

