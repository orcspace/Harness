import React,{lazy,Suspense} from 'react'
import {Avatar,Badge,Button,Checkbox,MessageActions,Spinner} from './ui'

const MarkdownAnswer=lazy(()=>import('./Answer'))
function Answer({text}){
  return <Suspense fallback={<Spinner/>}><MarkdownAnswer text={text}/></Suspense>
}

export function Reports({jobs}){
  return <div className="reports">{jobs.map((job,i)=>
    <details key={i}>
      <summary>{job.error?<Badge tone="danger">Ошибка</Badge>:job.output?<Badge tone="success">Готово</Badge>:<Spinner/>} {job.title}</summary>
      <Answer text={job.output||job.error||'В работе…'}/>
    </details>
  )}</div>
}

export function Message({message}){
  const agent=message.role==='assistant'
  return <article>
    <div className="author"><Avatar name={agent?'DeepSeek':'Вы'} kind={agent?'agent':'person'} size={24}/>{agent?'DeepSeek':'Вы'}</div>
    {message.results&&<Reports jobs={message.results}/>}
    {agent?<Answer text={message.content}/>:<div className="plain">{message.content}</div>}
    <MessageActions actions={['copy']} text={message.content}/>
  </article>
}

export function Plan({jobs,setJobs,run,discard}){
  const count=jobs.filter(j=>j.selected).length
  return <div className="panel">
    <div className="row"><strong>План работы</strong><Badge tone="purple">{count} из {jobs.length}</Badge></div>
    <progress max={jobs.length} value={count}/>
    {jobs.map((job,i)=><Checkbox key={i} label={job.title} checked={job.selected}
      onChange={()=>setJobs(jobs.map(j=>j===job?{...j,selected:!j.selected}:j))}/>)}
    <div className="row"><Button variant="ghost" onClick={discard}>Изменить запрос</Button>
    <Button disabled={!count} onClick={run}>Запустить · {count+1} запр.</Button></div>
  </div>
}
