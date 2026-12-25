module.exports = async function complete(messages, key, model, signal, format) {
  if (!key) throw Error('Укажите DEEPSEEK_API_KEY перед запуском')
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'},
    body: JSON.stringify({model, messages, thinking:format==='plan'?{type:'disabled'}:undefined, response_format:format==='plan'?{type:'json_object'}:undefined}),
    signal: AbortSignal.any([signal,AbortSignal.timeout(120000)])
  })
  if (!response.ok) throw Error('DeepSeek HTTP ' + response.status)
  const content = (await response.json()).choices?.[0]?.message?.content
  if (!content) throw Error('Нет ответа модели')
  return content
}
