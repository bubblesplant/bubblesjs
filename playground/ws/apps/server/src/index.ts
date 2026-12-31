import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { serve, upgradeWebSocket } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { WebSocketServer } from 'ws'

type ClientMessage = {
  type?: unknown
  content?: { text?: unknown; code?: unknown }
  uuid?: unknown
}

function readMessage(data: unknown): ClientMessage | undefined {
  if (typeof data !== 'string') return

  try {
    const message: unknown = JSON.parse(data)
    if (message && typeof message === 'object') return message as ClientMessage
  } catch {
    return
  }
}

const disconnectReasons = {
  1000: '正常关闭',
  1008: '策略拒绝',
  1012: '服务重启',
}

const app = new Hono()

app.get('/health', (context) => context.json({ ok: true }))

app.get(
  '/ws',
  upgradeWebSocket((context) => {
    const room = context.req.query('room') || 'general'

    return {
      onOpen(_event, socket) {
        socket.send(JSON.stringify({ type: 'welcome', content: { room } }))
      },
      onMessage(event, socket) {
        const message = readMessage(event.data)

        if (message?.type === 'echo' && typeof message.content?.text === 'string') {
          const uuid = typeof message.uuid === 'number' ? message.uuid : undefined
          socket.send(
            JSON.stringify({ type: 'echo', content: { text: message.content.text, room }, uuid }),
          )
          return
        }

        if (message?.type === 'ping') {
          socket.send(JSON.stringify({ type: 'pong', content: {} }))
          return
        }

        if (message?.type === 'disconnect') {
          const code = message.content?.code
          if (code === 1000 || code === 1008 || code === 1012) {
            socket.close(code, disconnectReasons[code])
            return
          }
        }

        socket.send(
          JSON.stringify({ type: 'error', content: { message: '无法识别这条消息或消息参数无效' } }),
        )
      },
    }
  }),
  (context) => context.text('请使用 WebSocket 连接此路径', 426),
)

const webRoot = fileURLToPath(new URL('../../web/dist/', import.meta.url))
if (existsSync(webRoot)) app.use('*', serveStatic({ root: webRoot }))

serve(
  {
    fetch: app.fetch,
    hostname: process.env.HOST || '127.0.0.1',
    port: Number(process.env.PORT || 8787),
    websocket: { server: new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 }) },
  },
  ({ address, port }) => console.log(`WebSocket playground: ${address}:${port}`),
)
