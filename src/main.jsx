import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/inter'
import {Badge,Breadcrumb,Button,IconButton,Kbd,SegmentedControl,TextArea,ThinkingLoader,Tooltip} from './ui'
import Icon from './Icon'
import Sidebar from './Sidebar'
import {Message,Plan,Reports} from './Conversation'
import {load,save,prompt} from './sessions'
import {plan,execute} from './orchestration'
import './style.css'

const options=[{value:'chat',label:'Чат',icon:<Icon name="chat"/>},{value:'team',label:'Оркестрация',icon:<Icon name="group"/>}]
const suggestions=[
  ['code','Ревью кода','Проведи ревью кода и предложи конкретные исправления.'],
  ['list','План работы','Составь пошаговый план реализации для '],
  ['file','Объяснить код','Объясни, как работает этот код, и покажи пример.']
]

function App(){
  const [project,setProject]=useState('')
  const [draft,write]=useState('')
  const [mode,setMode]=useState('chat')
  const [model,setModel]=useState('')
  useEffect(()=>{window.ade.model().then(setModel)},[])
  return <Workspace key={project} {...{project,setProject,model,draft,write,mode,setMode}}/>
}

function Workspace({project,setProject,model,draft,write,mode,setMode}){
  const [sessions,update]=useState(()=>load(project))
  const [id,select]=useState(null)
  const [file,attach]=useState(null)
  const [busy,wait]=useState('')
  const [error,report]=useState('')
  const [enter,setEnter]=useState(localStorage.enter!=='false')
  const [jobs,setJobs]=useState([])
  const [reports,show]=useState([])
  const request=useRef(null)
  const end=useRef()
  const input=useRef()
  const messages=sessions.find(s=>s.id===id)?.messages || []
  const locked=!!busy||!!jobs.length
  const home=!messages.length&&!locked
  useEffect(()=>end.current?.scrollIntoView(),[id,busy,error,jobs.length])
  function switchTo(next){
    select(next)
    write('')
    attach(null)
    setJobs([])
    show([])
    report('')
  }
  async function pick(type){
    try {
      const value=await window.ade[type]()
      if(value) type==='project'?setProject(value):attach(value)
      report('')
    } catch(e){report(e.message)}
  }
  function stop(){
    request.current?.abort()
    window.ade.stop()
  }
  async function send(run=false){
    if(request.current||!draft.trim()||(!run&&jobs.length))return
    const controller=new AbortController()
    request.current=controller
    const planning=mode==='team'&&!run
    wait(planning?'Составляю план':run?'Выполняю задачи':'Thinking')
    report('')
    show([])
    try {
      const question=prompt(draft,file)
      const history=[...messages,question].map(({role,content})=>({role,content}))
      if(planning){
        const tasks=await plan(history)
        controller.signal.throwIfAborted()
        setJobs(tasks)
        return
      }
      let response
      if(run){
        const tasks=jobs.filter(j=>j.selected)
        show(tasks)
        let finished=0
        response=await execute(history,tasks,(job,result)=>{
          show(prev=>prev.map(j=>j===job?{...j,...result}:j))
          if(++finished===tasks.length)wait('Собираю ответ')
        },controller.signal)
      }else response={content:await window.ade.ask(history)}
      controller.signal.throwIfAborted()
      const session={id:id||crypto.randomUUID(),messages:[...messages,question,{role:'assistant',...response}]}
      const next=[session,...sessions.filter(s=>s.id!==id)]
      update(next)
      switchTo(session.id)
      try { save(project,next) }
      catch { report('Не удалось сохранить историю. Скопируйте ответ перед закрытием окна.') }
    } catch(e){
      report(controller.signal.aborted?'Запрос остановлен':e.message.replace(/^.*?Error: /,''))
    } finally {
      request.current=null
      wait('')
    }
  }
  return <>
    <Sidebar {...{project,pick,locked,sessions,id,switchTo,enter,setEnter}}/>
    <main>
      <header><Breadcrumb items={[{label:project.split(/[\\/]/).pop()||'ADE'},{label:id?'Диалог':'Новая сессия'}]}/>
        <Badge dot tone="purple">{model||'DeepSeek'}</Badge></header>
      <div className={'workspace '+(home?'home':'')}>
        {home?<div className="intro">
          <div className="orbit" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i}/>)}</div>
          <h1>{mode==='chat'?'С чего начнём?':'Какую задачу разделим?'}</h1>
          <p>{mode==='team'?'Сначала план, затем параллельный анализ и общий ответ.':'Задайте вопрос или приложите код из проекта.'}</p>
        </div>:<section>
          {messages.map((message,i)=><Message key={i} message={message}/>)}
          {locked&&<div className="plain question">{draft} {file?.name}</div>}
          {busy&&<ThinkingLoader phases={[busy]} phase={0}/>}
          {!!reports.length&&<Reports jobs={reports}/>}
          {!!jobs.length&&!busy&&<Plan jobs={jobs} setJobs={setJobs} run={()=>send(true)} discard={()=>{setJobs([]);show([]);report('')}}/>}
          <div ref={end}/>
        </section>}
        {error&&<p role="alert">{error}</p>}
        {!locked?<footer>
          {file&&<Button size="sm" variant="secondary" iconRight={<Icon name="remove"/>} onClick={()=>attach(null)}>{file.name}</Button>}
          <TextArea ref={input} aria-label="Запрос" minRows={3} maxRows={8} placeholder="Опишите задачу…" value={draft} onChange={e=>write(e.target.value)}
            onKeyDown={e=>{
              if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&(enter||e.ctrlKey||e.metaKey)){e.preventDefault();send()}
            }}/>
          <nav>
            <Tooltip content={project?'Прикрепить файл':'Открыть проект'}>
              <IconButton label={project?'Прикрепить файл':'Открыть проект'} icon={<Icon name="add"/>} onClick={()=>pick(project?'attach':'project')}/>
            </Tooltip>
            <SegmentedControl options={options} value={mode} onChange={setMode} size="sm"/>
            <div className="spacer"/>
            <Kbd keys={enter?'Enter':['Ctrl','Enter']}/>
            <Button aria-label="Отправить" disabled={!draft.trim()} onClick={()=>send()}><Icon name="send"/></Button>
          </nav>
        </footer>:busy?<div className="stop"><Button variant="secondary" onClick={stop} icon={<Icon name="stop"/>}>Остановить</Button></div>:null}
        {home&&<div className="shortcuts">{suggestions.map(([icon,label,text])=>
          <Button key={icon} size="sm" variant="ghost" icon={<Icon name={icon}/>} onClick={()=>{write(text);input.current?.focus()}}>{label}</Button>)}</div>}
      </div>
    </main>
  </>
}
createRoot(document.querySelector('#root')).render(<App/>)
