import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import Icon from './Icon'
import logo from '../assets/icon.svg'
import {load,save,prompt} from './sessions'
import './style.css'

function App(){
  const [project,setProject]=useState('')
  const [model,setModel]=useState('')
  useEffect(()=>{window.ade.model().then(setModel)},[])
  return <Workspace key={project} {...{project,setProject,model}}/>
}

function Workspace({project,setProject,model}){
  const [sessions,update]=useState(()=>load(project))
  const [id,select]=useState(null)
  const [draft,write]=useState('')
  const [file,attach]=useState(null)
  const [busy,wait]=useState(false)
  const [error,report]=useState('')
  const end=useRef()
  const messages=sessions.find(s=>s.id===id)?.messages || []
  useEffect(()=>end.current?.scrollIntoView(),[id,busy,error])
  function switchTo(next){
    select(next)
    write('')
    attach(null)
    report('')
  }
  async function pick(type){
    try {
      const value=await window.ade[type]()
      if(value) type==='project'?setProject(value):attach(value)
      report('')
    } catch(e){report(e.message)}
  }
  async function send(){
    if(busy||!project||!draft.trim())return
    wait(true)
    report('')
    try {
      const history=[...messages,prompt(draft,file)]
      const content=await window.ade.ask(history)
      const session={id:id||crypto.randomUUID(),messages:[...history,{role:'assistant',content}]}
      const next=[session,...sessions.filter(s=>s.id!==id)]
      save(project,next)
      update(next)
      switchTo(session.id)
    } catch(e){report(e.message)}
    finally {wait(false)}
  }
  return <>
    <aside>
      <header><img src={logo} width="30"/> ADE</header>
      <button disabled={busy} onClick={()=>pick('project')} title={project}><Icon name="folder"/><span>{project.split(/[\\/]/).pop()||'Открыть проект'}</span></button>
      <button disabled={busy} onClick={()=>switchTo(null)}><Icon name="add"/>Новая сессия</button>
      <small>СЕССИИ</small>
      {sessions.map(s=><button disabled={busy} className={id===s.id?'active':''} key={s.id} onClick={()=>switchTo(s.id)}><Icon name="chat"/><span>{s.messages[0].content.slice(0,60)}</span></button>)}
    </aside>
    <main>
      <header>{id?'Диалог':'Новая сессия'}<em>{model}</em></header>
      <section>
        {!messages.length && <center><img src={logo} width="60"/><h1>{project?'С чего начнём?':'Выберите проект'}</h1>
          {project?<p>Прикрепите файл или задайте вопрос по коду.</p>:<button className="primary" onClick={()=>pick('project')}><Icon name="folder"/>Открыть папку</button>}</center>}
        {messages.map((m,i)=><article key={i}><b>{m.role==='user'?'Вы':'DeepSeek'}</b>{m.content}</article>)}
        {busy&&<p>Ожидаю ответ…</p>}
        <div ref={end}/>
      </section>
      <footer>
        {error&&<p role="alert">{error}</p>}
        {file&&<button disabled={busy} onClick={()=>attach(null)}>{file.name}<Icon name="remove"/></button>}
        <textarea disabled={!project||busy} placeholder="Опишите задачу…" value={draft} onChange={e=>write(e.target.value)} onKeyDown={e=>{
          if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}
        }}/>
        <nav><button disabled={!project||busy} onClick={()=>pick('attach')}><Icon name="file"/>Прикрепить файл</button>
        <button className="primary" aria-label="Отправить" disabled={!draft.trim()||busy} onClick={send}><Icon name="send"/></button></nav>
      </footer>
    </main>
  </>
}
createRoot(document.querySelector('#root')).render(<App/>)
