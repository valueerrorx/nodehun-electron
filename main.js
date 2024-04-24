import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const languageToolUrl = 'http://localhost:8081/v2/check';
const language = 'en-US'; // Spracheinstellung


import('node-jre').then(jre => {
    const languageToolJarPath = path.join(__dirname, 'LanguageTool-6.3', 'languagetool-server.jar');
    console.log("starting languagetool api on", languageToolUrl)

    const process = jre.default.spawn(
        ['java', '-cp', languageToolJarPath], // Klassenpfad
        'org.languagetool.server.HTTPServer', // Hauptklasse der LanguageTool API
        ['--port', '8081', '--allow-origin', '*'] // Zusätzliche Argumente, z.B. Port und CORS-Erlaubnis
    );

    process.stdout.on('data', data => {  console.log('LanguageTool Output:', data.toString());  });
    process.stderr.on('data', data => {  console.error('LanguageTool Error:', data.toString()); });
    process.on('exit', code => { console.log(`LanguageTool exited with code ${code}`); });
})
.catch(err => { console.error('Error loading node-jre module:', err);});




let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        title: "My Electron App",
        width: 1200,
        height: 600,
        webPreferences: {
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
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



ipcMain.handle('checktext', async (event, text) => {
    try {
        const response = await fetch(languageToolUrl, {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
            body: new URLSearchParams({ text: text, language: language}).toString() 
        });
        if (!response.ok) { throw new Error(`HTTP error! status: ${response.status}`);   }
        const data = await response.json();
        return data.matches
    } catch (error) {
        console.error('Error sending text to LanguageTool:', error);
        return error.message   ;
    }
});





