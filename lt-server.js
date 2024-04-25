
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import('node-jre').then(jre => {
    const languageToolJarPath = path.join(__dirname, 'LanguageTool-6.3', 'languagetool-server.jar');
 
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










