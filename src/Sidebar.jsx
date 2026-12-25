import React,{useState} from 'react'
import {Button,Dialog,EmptyState,ScrollArea,Separator,Switch,TextField} from './ui'
import Icon from './Icon'
import logo from '../assets/icon.svg'

export default function Sidebar({project,pick,locked,sessions,id,switchTo,enter,setEnter}){
  const [query,search]=useState('')
  const [settings,show]=useState(false)
  const filtered=sessions.filter(s=>s.messages.some(m=>m.content.toLowerCase().includes(query.toLowerCase())))
  return <aside>
    <header><img src={logo} width="30"/>ADE</header>
    <button className="item" disabled={locked} onClick={()=>pick('project')} title={project}>
      <Icon name="folder"/><span>{project.split(/[\\/]/).pop()||'Открыть проект'}</span></button>
    <Button variant="secondary" disabled={locked} icon={<Icon name="add"/>} onClick={()=>switchTo(null)}>Новая сессия</Button>
    <Separator/>
    <TextField aria-label="Поиск сессий" placeholder="Поиск сессий" size="sm" value={query} onChange={e=>search(e.target.value)}/>
    <small>ИСТОРИЯ</small>
    <ScrollArea className="history">
      {!filtered.length&&<EmptyState bare title={query?'Ничего не найдено':'Нет сессий'} icon={<Icon name="chat"/>}/>}
      {filtered.map(s=><button disabled={locked} className={'item '+(s.id===id?'active':'')} key={s.id} onClick={()=>switchTo(s.id)}>
        <Icon name="chat"/><span>{s.messages[0].content.slice(0,65)}</span></button>)}
    </ScrollArea>
    <button className="item" onClick={()=>show(true)}><Icon name="settings"/>Настройки</button>
    <Dialog open={settings} onOpenChange={show} title="Настройки" closeLabel="Закрыть">
      <Switch label="Отправлять по Enter" description="Если выключено, используйте Ctrl или ⌘ + Enter." checked={enter}
        onChange={e=>{setEnter(e.target.checked);localStorage.enter=String(e.target.checked)}}/>
      <p>История сохраняется локально. Модель получает сообщения текущей сессии вместе с приложенными файлами.</p>
      <p>Для подключения задайте DEEPSEEK_API_KEY до запуска приложения.</p>
    </Dialog>
  </aside>
}
