# @bubblesjs/ws

面向浏览器的 WebSocket 客户端，提供 JSON 消息、事件订阅、自动重连和心跳。可以在 [Playground](/playground/) 里连接 Hono 服务，逐项试用这些功能。

## 安装

```sh
pnpm add @bubblesjs/ws
```

## 建立连接和发送消息

示例使用当前站点的 `/ws` 服务。`MessageType` 的两个类型参数分别指定消息名和 `content` 的类型。

```ts
import { WebSocketClient, type MessageType } from '@bubblesjs/ws'

type EchoMessage = MessageType<'echo', { text: string }>
const ws = new WebSocketClient<EchoMessage>('/ws')

const offMessage = ws.onmessage(({ data }) => console.log(data))

try {
  const params = new URLSearchParams({ room: 'general' })
  await ws.connect(params.toString())
  ws.send({ type: 'echo', content: { text: '你好' } })
} catch (error) {
  console.error('本次连接失败', error)
}
```

`connect()` 成功时返回 `SocketStateEnum.OPEN`。握手失败、超时或主动取消时，Promise 会拒绝。自动重连成功同样会触发 `onopen`，可以在那里恢复需要初始化的业务状态。

`send()` 返回 `true` 表示已调用浏览器的发送接口，断开时返回 `false`。发送时会保留消息原有的 `uuid`，缺省时为发送的副本生成一个。需要确认服务端收到时，可以像 Playground 一样监听服务端回显。

## 切换参数和清理订阅

连接中使用相同参数会共用握手，不传参数时沿用当前参数。要切换到另一个房间，先断开，再传入新的查询字符串。

```ts
ws.close()
await ws.connect(new URLSearchParams({ room: 'support' }).toString())
```

`onopen`、`onmessage`、`onclose` 和 `onerror` 都返回退订函数。用 `offMessage()` 移除上面注册的消息回调。某个回调抛出的错误会被报告，同一事件的其他订阅可以继续执行。

`close()` 停止连接、重连和心跳，保留订阅。组件卸载时用退订函数移除自己的回调，整个页面结束使用该客户端时用 `dispose()` 清除全部订阅并断开。

## 配置重连和心跳

构造函数的第二个参数可选，时间单位为毫秒。

| 选项                   | 默认值   | 说明                                          |
| ---------------------- | -------- | --------------------------------------------- |
| `connectTimeout`       | `10_000` | 一次握手的等待时间。                          |
| `reconnectInterval`    | `10_000` | 下一次自动重连前的等待时间。                  |
| `maxReconnectAttempts` | `5`      | 自动重连次数上限，传 `0` 可关闭自动重连。     |
| `heartbeatInterval`    | `30_000` | 空闲时发送心跳的间隔，传 `false` 可关闭心跳。 |

重连沿用本次连接的查询参数。收到关闭码 `1000` 或 `1008` 时停止，其他非主动断开和握手超时可触发重连。短时间内反复断开会累积重连次数，连接持续至少 10 秒后再断开会重置次数。

心跳发送应用层 JSON `{"type":"ping","content":{}}`，收到任何消息后重新计时。应用可以按自己的协议处理 `pong` 和超时。`closeConsole()` 可以关闭当前客户端的内置日志。
