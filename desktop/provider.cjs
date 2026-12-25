module.exports = async function complete(messages, key, model) {
  if (!key) throw Error('Укажите DEEPSEEK_API_KEY перед запуском')
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json'},
    body: JSON.stringify({model, messages}),
    signal: AbortSignal.timeout(120000)
  })
  if (!response.ok) throw Error('DeepSeek HTTP ' + response.status)
  const content = (await response.json()).choices?.[0]?.message?.content
  if (!content) throw Error('Нет ответа модели')
  return content
}
