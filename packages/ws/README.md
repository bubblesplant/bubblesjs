# @bubblesjs/ws

浏览器 WebSocket 客户端封装，提供连接、发送消息、事件订阅、自动重连和定时心跳发送。无运行时依赖，可用于 Vue、React 或原生 JavaScript 项目。

发送格式为 `{ type, content, uuid? }`，业务自由定义 `type` 和 `content`。收到的数据仍通过原生 `MessageEvent` 交给应用。

## 安装

```bash
pnpm add @bubblesjs/ws
```

本仓库内的应用可以使用 `"@bubblesjs/ws": "workspace:*"`。

## 使用

```ts
import { WebSocketClient, type MessageType } from '@bubblesjs/ws'

type ChatMessage = MessageType<'chat', { text: string }>
const ws = new WebSocketClient<ChatMessage>('wss://example.com/ws')

const offMessage = ws.onmessage((event) => {
  console.log('收到消息：', event.data)
})

ws.onclose((event) => {
  console.log('连接关闭：', event.code)
})

ws.onerror((event) => {
  console.error('连接异常：', event)
})

const params = new URLSearchParams({ room: 'general' })
try {
  await ws.connect(params.toString())
  ws.send({ type: 'chat', content: { text: 'hello' } })
} catch (error) {
  console.error('本次连接未成功：', error)
}

// offMessage() 只取消上面的消息订阅。
// ws.close() 暂时断开，之后可以重新 connect()。
// ws.dispose() 在页面或业务结束时同时清理连接和订阅。
```

在 `await ws.connect()` 成功后或 `onopen` 回调里可以发送消息。`onopen` 在自动重连成功时也会触发。

## 配置

`new WebSocketClient(url, options?)` 只创建客户端，调用 `connect()` 才建立连接。时间参数的单位是毫秒。

| 配置                   | 默认值   | 用途                            |
| ---------------------- | -------- | ------------------------------- |
| `connectTimeout`       | `10_000` | 等待单次握手的时间              |
| `reconnectInterval`    | `10_000` | 等待下一次重连的时间            |
| `maxReconnectAttempts` | `5`      | 自动重连上限，设为 `0` 可以关闭 |
| `heartbeatInterval`    | `30_000` | 空闲心跳间隔，设为 `false` 关闭 |

## API

| 成员                  | 说明                                                                  |
| --------------------- | --------------------------------------------------------------------- |
| `connect(params?)`    | 传入查询字符串，成功时返回 `SocketStateEnum.OPEN`，失败时拒绝 Promise |
| `readyState`          | 当前原生连接的状态，没有连接时为 `undefined`                          |
| `send(message)`       | 将 JSON 提交给浏览器后返回 `true`，未连接时返回 `false`               |
| `onopen(callback)`    | 订阅打开事件，返回退订函数                                            |
| `onmessage(callback)` | 订阅 `MessageEvent`，返回退订函数                                     |
| `onclose(callback)`   | 订阅非主动关闭的 `CloseEvent`，返回退订函数                           |
| `onerror(callback)`   | 订阅原生错误或握手超时事件，返回退订函数                              |
| `close()`             | 断开并停止重连和心跳，保留订阅，返回断开前的连接状态                  |
| `dispose()`           | 断开并清除全部订阅                                                    |
| `closeConsole()`      | 关闭当前实例的运行日志                                                |

## 连接与发送约定

- 不传参数时沿用当前连接参数。握手中传相同参数会共用同一个 Promise，已经连上时直接返回 `OPEN`。需要换房间等查询参数时，先 `close()` 再 `connect(newParams)`。
- 握手超时和异常断开会自动重连，继续使用同一组参数。关闭码 `1000`、`1008` 不重连。连接持续至少 10 秒后断开，才会重置自动重连计数。每次 `connect()` 的 Promise 只对应当次握手，后续恢复通过 `onopen` 观察。
- `close()` 不触发 `onclose`。组件只需要清理自己的回调时调用退订函数，整个客户端结束时用 `dispose()`。某个监听器抛错会报告给宿主，其他监听器可以继续执行。
- 心跳发送 `{"type":"ping","content":{}}`，收到任意消息后重新计时。它是应用层保活，服务端可以回 `pong`，客户端不会等 `pong` 判活。
- `send()` 会保留已有的 `uuid`，没有时为发出的副本生成一个。断线消息不会补发，`true` 只表示 SDK 调用了浏览器的 `send()`。

## Playground

[WebSocket 实验台](../../playground/ws/README.md) 用 Vue 和 Hono 演示连接、收发、退订、重连、心跳和清理。按章操作后可以看到真实的事件记录和对应代码。

## 本地开发

在仓库根目录执行：

```bash
vp run --filter @bubblesjs/ws typecheck
vp test run packages/ws
vp run --filter @bubblesjs/ws build
```

构建输出为 `dist/index.js` 和 `dist/index.d.ts`，使用 ESM 模块格式。此包面向具备原生 `WebSocket` 的浏览器环境；服务端渲染时请在浏览器端建立连接。
