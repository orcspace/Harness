const {contextBridge,ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('ade',{
  project:()=>ipcRenderer.invoke('project'),
  attach:()=>ipcRenderer.invoke('attach'),
  model:()=>ipcRenderer.invoke('model'),
  stop:()=>ipcRenderer.invoke('stop'),
  ask:(messages,format)=>ipcRenderer.invoke('ask',messages,format)
})
