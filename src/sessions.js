export function load(project){
  return JSON.parse(localStorage.getItem(project) || '[]')
}
export function save(project, sessions){
  localStorage.setItem(project, JSON.stringify(sessions))
}
export function prompt(text,file){
  return {role:'user',content:file ? text+'\n\n'+file.name+'\n'+file.text : text}
}
