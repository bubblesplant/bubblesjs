export const chapters = [
  {
    id: 'connect',
    title: '连接与参数',
    description: '用查询参数选择房间，观察连接成功、参数冲突和换房时的事件。',
    code: `const params = new URLSearchParams({ room: 'general' })

try {
  await ws.connect(params.toString())
  ws.close()
  params.set('room', 'dev')
  await ws.connect(params.toString())
} catch (error) {
  console.error('连接失败', error)
}`,
  },
  {
    id: 'send',
    title: '收发消息',
    description: '发送一条 JSON 消息，比较 send() 的返回值、服务器回显和消息里的 uuid。',
    code: `import type { MessageType } from '@bubblesjs/ws'

const message: MessageType<'echo', { text: string }> = {
  type: 'echo',
  content: { text: '你好，WebSocket' },
  uuid: 42,
}

ws.onmessage(({ data }) => console.log('收到消息', data))
const sent = ws.send(message)
if (!sent) console.log('当前连接未打开')`,
  },
  {
    id: 'events',
    title: '订阅与退订',
    description: '让两个回调同时接收消息，再取消其中一个，观察另一个是否继续收到消息。',
    code: `const offA = ws.onmessage(({ data }) => console.log('订阅 A', data))
ws.onmessage(({ data }) => console.log('订阅 B', data))

offA()
ws.send({ type: 'echo', content: { text: '只通知订阅 B' } })`,
  },
  {
    id: 'reconnect',
    title: '自动重连',
    description: '让服务端用 1012、1000 或 1008 关闭连接，观察哪些关闭会触发重连。',
    code: `const ws = new WebSocketClient(url, {
  reconnectInterval: 2_000,
  maxReconnectAttempts: 3,
})

ws.onclose(({ code }) => console.log('关闭码', code))
ws.onopen(() => console.log('连接已打开'))
await ws.connect()
ws.send({ type: 'disconnect', content: { code: 1012 } })`,
  },
  {
    id: 'heartbeat',
    title: '心跳',
    description:
      '观察空闲时服务端收到 JSON ping 后回复的 pong，设置 heartbeatInterval: false 可关闭心跳。',
    code: `const ws = new WebSocketClient(url, { heartbeatInterval: 3_000 })

ws.onmessage(({ data }) => {
  const frame = JSON.parse(data)
  if (frame.type === 'pong') console.log('收到 pong', frame)
})

await ws.connect()`,
  },
  {
    id: 'cleanup',
    title: '关闭与清理',
    description: '分别调用 close() 和 dispose()，比较再次连接后哪些订阅还会收到消息。',
    code: `import { onUnmounted } from 'vue'

ws.onmessage(({ data }) => console.log(data))
onUnmounted(() => ws.dispose())

ws.close()
await ws.connect()`,
  },
] as const

export type ChapterId = (typeof chapters)[number]['id']
