## Quick Note Taker

## 5.1 Group Information: 
*Group Number*: Group 5
*Course Name*: Software Engineering
*Course Code*: 0E303001

## 5.2 App Description:
Quick Note Taker is a robust desktop application built with the Electron framework, designed to streamline personal productivity and secure document management. It expands upon a foundational note-taking interface by introducing a rich text editor for dynamic formatting, alongside a dedicated soft-delete Trash Bin to prevent accidental data loss. To ensure user privacy, the app features individual AES-256 cryptographic password protection for securing sensitive notes. Furthermore, it enhances accessibility and offline sharing capabilities with a built-in keyboard shortcut cheat sheet and a native PDF export engine, providing a comprehensive and reliable offline workspace.

## 5.3 Group Roster & Roles

## Group Leader - Sherpa, Mingmar Dorjey (2024591048)
*Feature 1 (Hard)* : Rich text editor: Bold, Italic, Underline formatting.

*Description*: Upgrades the core workspace from a plain-text note environment into an immersive rich text canvas. The traditional `<textarea>` was replaced with an HTML5 `contenteditable` viewport element. A custom text styling action bar was built above the workspace to listen for formatting actions. Clicking these buttons leverages targeted DOM Selection range scripts (`document.execCommand` formatting blocks) to seamlessly embed inline typographic structures (`font-weight: bold`, `font-style: italic`, `text-decoration: underline`) directly into highlighted content blocks. The auto-save database serialization pipeline was modified to capture, parse, and safely maintain raw HTML string formatting inside the local `notes.json` collection.*

*Files Modified*: `renderer.js`, `index.html`, `style.css`


## Group Member - Sharma, Sutihar Bishnu Kumar (2024791041)
*Feature 2 (Hard)*: Password protection for individual notes.

*Description*: Introduces robust cryptographic data privacy at a granular note-by-note scale. When a user triggers the "Lock Note" button, a custom HTML modal layer intercepts operations and prompts the user to supply a password wrapper. This string is pushed across an Inter-Process Communication (IPC) bridge to Electron's main execution loop. Here, Node's built-in `crypto` module runs a secure symmetric encryption standard (`aes-256-cbc`) alongside an auto-generated random Initialization Vector (IV). The encrypted cipher payload is written to disk inside the notebook's file tree. Clicking a locked item in the sidebar brings up a secure text prompt dialog; if verification fails or is canceled, the content string remains locked on disk.

*Files Modified*: `main.js`, `preload.js`, `renderer.js`, `index.html`


## Group Member - Baniya, Swastika (2024691029)

*Feature 3 (Medium)*: Note trash bin: restore or permanently delete notes .

*Description*: Implements a safety management layer by adding a structural "soft-delete" Trash Bin framework. Pressing a note deletion button no longer cuts records directly from the database tree array. Instead, it alters a boolean property state parameter (`deleted: true`) inside the target document object. A clean filter interface was introduced into the sidebar navigation layout to allow users to switch between their active writing list and the Trash Bin view. In the Trash view, unique state-controlled action listeners allow users to either execute deep JavaScript array mutations to strip the note file entirely from the user profile database, or clear the deletion property to cleanly restore the notes back to the active list.

*Files Modified*: `main.js`, `preload.js`, `renderer.js`, `index.html`


## Group Member - Srijana Bajagain (2024791032)

*Feature 4 (Medium)*: Export Note to PDF Compilation System.

*Description*: Provides seamless document compilation capability by rendering digital note entries into standardized print layouts without external node pack dependencies. The feature hooks a renderer user interface click event onto an IPC event bus connecting straight to Electron's main application routine. The main script runs Chromium's internal print interface via the native `webContents.printToPDF()` routine, pairing it with the system window environment's native `dialog.showSaveDialog()` module to select custom local output targets. To keep output clean, custom `@media print` layouts were built inside the global stylesheets to hide structural buttons, menus, and sidebars, outputting only clean text sheets.

*Files Modified*: `main.js`, `preload.js`, `renderer.js`, `index.html`, `style.css`


## Group Member - Gurung, Aliza (2024501005)

*Feature 5 (Easy)*: Keyboard shortcut cheat sheet dialog.

*Description*: Enhances app accessibility and usability by tracking core keyboard controls inside an accessible reference dashboard. A dedicated "Help" entry was mapped directly into the application's top window platform menu layer through Electron's native `Menu.buildFromTemplate()` interface mapping. Selecting the "Keyboard Shortcuts" option broadcasts an internal window trigger down to the renderer process context script. The front-end captures this call and dynamically acts on it, bringing up a modal overlay panel over the workspace listing all available workspace shortcuts (e.g., New Note, Save, Save As, Search).

*Files Modified*: `main.js`, `preload.js`, `renderer.js`, `index.html`


## 5.4 How to Run the App

*Install Node.js(latest)*: Download and install the Recommended LTS (Long Term Support) version of Node.js from https://nodejs.org. This installation automatically links npm (Node Package Manager) to your system's global command line environment.

*Open Terminal*: Open your operating system's native command-line interface (Terminal on macOS/Linux, or Command Prompt/PowerShell on Windows) and change directories (cd) until your console path points directly inside the root directory folder of the project.

*Install Dependencies*: Execute the core node package installation command to download and compile the local framework configuration components required by the app:

## Bash
*type this in command line* -> npm install --save-dev electron
(This utility creates the node_modules/ folder directory and safely structures all necessary packages locally).

*Start the Application*: Once the installation sequence registers complete, execute the boot script command to launch the primary application window process pipeline:

## Bash
*type this in command line* -> npm start
(The Electron system engine will initialize immediately, running the live development workspace environment).

*After executing this, the electron pops over the screen displaying our "Quick Note Taker". This is how following above instructions we can run the application in very fine way without any errors.*


## 5.5 How to Install the App

*For Windows Operating Systems*: 

Navigate into the local dist/ output directory folder generated by the compilation builder process.
Locate the standalone installation executable file (e.g., quick-note-taker-setup.exe).
Double-click the .exe file to initiate the automated setup wizard. 
The installer will unpack all background assets, link required execution paths, and seamlessly pin an accessible application launch icon directly onto your desktop and Start Menu workspace.

*For macOS Operating Systems*:

Navigate into the local dist/ output directory folder.
Locate the packaged Apple disk image archive file (e.g., quick-note-taker.dmg).
Double-click the .dmg file to mount the installer volume on your system desktop.
In the pop-up window interface that appears, drag the application icon symbol and drop it directly into your native system Applications directory folder container to finalize the installation profile.

*Following these instructions, we can successsfully install and run the fully compiled, production-ready standalone desktop application on both Windows / macOS Operating System*




