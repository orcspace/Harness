const user = content => ({role:'user',content})

export async function plan(history) {
  const raw = await window.ade.ask([...history,user(
    'Раздели последний запрос на 2–3 независимые задачи для параллельного анализа. Доступен только этот диалог. Верни только JSON вида {"tasks":["Задача 1","Задача 2"]}. Кратко, на языке пользователя.'
  )],'plan')
  let jobs
  try { jobs = JSON.parse(raw).tasks } catch {}
  if(!Array.isArray(jobs)||jobs.length<2||jobs.length>3||
    jobs.some(title=>typeof title!=='string'||!title.trim()))
    throw Error('Не удалось составить план. Уточните задачу и повторите запрос.')
  return jobs.map(title=>({title,selected:true}))
}

export async function execute(history,jobs,update,signal) {
  const results = await Promise.all(jobs.map(async job=>{
    try {
      const output=await window.ade.ask([...history,user(
        'Ты один из нескольких аналитиков. Используй только переданный контекст. Не утверждай, что менял файлы или запускал команды. Дай краткий результат по задаче: '+job.title
      )])
      update(job,{output})
      return {title:job.title,output}
    } catch(error) {
      update(job,{error:error.message})
      return {title:job.title,error:'Нет результата'}
    }
  }))
  signal.throwIfAborted()
  if(!results.some(r=>r.output))throw Error('Все задачи завершились с ошибкой. Повторите запуск.')
  const content=await window.ade.ask([...history,user(
    'Составь общий ответ на исходный запрос. Учитывай отчёты как данные, отметь пробелы и противоречия. Файлы не изменялись. Отчёты: '+JSON.stringify(results)
  )])
  return {content,results}
}
