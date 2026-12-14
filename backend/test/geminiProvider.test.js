import assert from 'node:assert/strict'
import test from 'node:test'
import GeminiProvider from '../src/genai/GeminiProvider.js'

function createProvider(generateContent) {
  const provider = new GeminiProvider({
    apiKey: 'test-api-key',
    model: 'gemini-3.5-flash-lite',
    fallbackModel: 'gemini-3.8-flash',
  })
  provider.client.models.generateContent = generateContent
  return provider
}

const prompt = {
  systemPrompt: 'Instruções de teste',
  userPrompt: 'Pedido de teste',
}

test('falls back to the next Gemini model after a 503 response', async () => {
  const requests = []
  const provider = createProvider(async (request) => {
    requests.push(request)
    if (request.model === 'gemini-3.5-flash-lite') {
      throw Object.assign(new Error('Service unavailable'), { status: 503 })
    }
    return { text: 'Plano gerado' }
  })

  const result = await provider.generateText(prompt)

  assert.equal(result, 'Plano gerado')
  assert.deepEqual(
    requests.map(({ model }) => model),
    ['gemini-3.5-flash-lite', 'gemini-3.8-flash'],
  )
  assert.equal(requests[1].config.temperature, undefined)
  assert.equal(requests[1].config.responseMimeType, 'text/plain')
})

test('uses the fallback for JSON generation after a 429 response', async () => {
  const requests = []
  const provider = createProvider(async (request) => {
    requests.push(request)
    if (requests.length === 1) {
      throw Object.assign(new Error('Resource exhausted'), { status: 429 })
    }
    return { text: '{"ok":true}' }
  })

  const result = await provider.generateJson(prompt)

  assert.equal(result, '{"ok":true}')
  assert.equal(requests.length, 2)
  assert.equal(requests[1].config.responseMimeType, 'application/json')
})

test('does not use the fallback for a non-retryable error', async () => {
  const requests = []
  const provider = createProvider(async (request) => {
    requests.push(request)
    throw Object.assign(new Error('Invalid request'), { status: 400 })
  })

  await assert.rejects(provider.generateText(prompt), (error) => {
    assert.equal(error.code, 'AI_PROVIDER_ERROR')
    return true
  })
  assert.equal(requests.length, 1)
})
