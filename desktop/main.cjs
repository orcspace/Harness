const {app, nativeTheme, BrowserWindow, dialog, ipcMain} = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')
const complete = require('./provider.cjs')
const key = process.env.DEEPSEEK_API_KEY
delete process.env.DEEPSEEK_API_KEY
const model = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash'

app.whenReady().then(() => {
  nativeTheme.themeSource = "dark"
  const win = new BrowserWindow({
    width: 1220, height: 800, minWidth: 820, minHeight: 540,
    backgroundColor: '#141519', autoHideMenuBar: true,
    icon: path.join(__dirname,'../assets/icon.png'),
    webPreferences: {preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}
  })
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate', e=>e.preventDefault())
  let project
  ipcMain.handle('project', async ()=>{
    const {filePaths:[dir]} = await dialog.showOpenDialog(win,{properties:['openDirectory']})
    if(dir) project = await fs.realpath(dir)
    return dir && project
  })
  ipcMain.handle('attach', async ()=>{
    if(!project) throw Error('Выберите проект')
    const {filePaths:[file]} = await dialog.showOpenDialog(win,{defaultPath:project,properties:['openFile']})
    if(!file) return
    const real = await fs.realpath(file)
    const name = path.relative(project,real)
    const stat = await fs.stat(real)
    if(path.isAbsolute(name)||name.startsWith('..')||!stat.isFile()||stat.size>64000)
      throw Error('Выберите текстовый файл проекта до 64 КБ')
    const text = await fs.readFile(real,'utf8')
    if(text.includes('\0')) throw Error('Нужен текстовый файл')
    return {name,text}
  })
  ipcMain.handle('model',()=>model)
  const requests = new Set()
  function stop() {
    for (const controller of requests) controller.abort()
  }
  win.webContents.on('did-start-navigation',stop)
  win.on('closed',stop)
  ipcMain.handle('stop',stop)
  ipcMain.handle('ask',async (_,messages,format)=>{
    const controller = new AbortController()
    requests.add(controller)
    try {
      return await complete(messages,key,model,controller.signal,format)
    } finally {
      requests.delete(controller)
    }
  })
  win.loadFile(path.join(__dirname,'../dist/index.html'))
})
app.on('window-all-closed',()=>app.quit())
