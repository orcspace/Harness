const {contextBridge,ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('ade',{
  project:()=>ipcRenderer.invoke('project'),
  attach:()=>ipcRenderer.invoke('attach'),
  model:()=>ipcRenderer.invoke('model'),
  ask:messages=>ipcRenderer.invoke('ask',messages)
})
