# @bubblesjs/ws

A browser WebSocket client for JSON messages, event subscriptions, reconnects, and heartbeats. Try each feature against a Hono server in the [Playground](/en/playground/).

## Install

```sh
pnpm add @bubblesjs/ws
```

## Connect and send messages

This example uses the current site's `/ws` endpoint. The two type parameters of `MessageType` specify the message name and the shape of `content`.

```ts
import { WebSocketClient, type MessageType } from '@bubblesjs/ws'

type EchoMessage = MessageType<'echo', { text: string }>
const ws = new WebSocketClient<EchoMessage>('/ws')

const offMessage = ws.onmessage(({ data }) => console.log(data))

try {
  const params = new URLSearchParams({ room: 'general' })
  await ws.connect(params.toString())
  ws.send({ type: 'echo', content: { text: 'Hello' } })
} catch (error) {
  console.error('Connection attempt failed', error)
}
```

`connect()` resolves to `SocketStateEnum.OPEN`. A failed handshake, timeout, or explicit cancellation rejects the promise. `onopen` also runs after a successful reconnect, so you can restore application state there.

`send()` returns `true` once it calls the browser's send method, or `false` while disconnected. It preserves an existing `uuid` and adds one to the outgoing copy if needed. For confirmation from the server, listen for an echo as in the Playground.

## Switch parameters and clean up

Calls with the same parameters share a pending handshake. Omitting parameters reuses the current ones. To switch rooms, disconnect first, then connect with a new query string.

```ts
ws.close()
await ws.connect(new URLSearchParams({ room: 'support' }).toString())
```

`onopen`, `onmessage`, `onclose`, and `onerror` each return an unsubscribe function. Call `offMessage()` to remove the message listener registered above. If one listener throws, the error is reported and other listeners can still run.

`close()` stops the connection, retries, and heartbeat while keeping subscriptions. Unsubscribe when a component unmounts. Call `dispose()` to disconnect and remove all subscriptions when the page finishes using the client.

## Configure retries and heartbeats

The constructor accepts an optional second argument. Durations are in milliseconds.

| Option                 | Default  | Description                                                             |
| ---------------------- | -------- | ----------------------------------------------------------------------- |
| `connectTimeout`       | `10_000` | Time to wait for one handshake.                                         |
| `reconnectInterval`    | `10_000` | Delay before the next automatic retry.                                  |
| `maxReconnectAttempts` | `5`      | Maximum automatic retries. Use `0` to turn off retries.                 |
| `heartbeatInterval`    | `30_000` | Time between heartbeats while idle. Use `false` to turn off heartbeats. |

Retries reuse the connection's query string. Close codes `1000` and `1008` stop retries. Other remote closes and handshake timeouts can trigger a retry. Short-lived connections keep the retry count. A connection that lasts at least 10 seconds resets the count when it closes.

The heartbeat sends an application-level JSON `{"type":"ping","content":{}}` and restarts its timer whenever a message arrives. Handle `pong` and timeouts according to your application's protocol. Call `closeConsole()` to turn off this client's built-in logging.
