# Playground

The WebSocket lab lives in `playground/ws` in the BubblesJS repository. A Vue 3.6 frontend talks to a Hono WebSocket server. Each chapter has interactive controls, a code example, and a live event log.

## Run locally

Get the [BubblesJS source](https://github.com/435012357/bubblesjs) and run these commands from the repository root.

```sh
vp install --frozen-lockfile
pnpm --dir playground/ws dev
```

Open `http://localhost:5174`. In development, Vite+ forwards `/ws` to the Hono server.

## What to try

| Chapter       | What you can observe                                                                  |
| ------------- | ------------------------------------------------------------------------------------- |
| Connection    | Matching parameters share the handshake. Disconnect to switch rooms.                  |
| Messages      | Send JSON and see the server echo it. Sending while offline returns `false`.          |
| Subscriptions | Register two listeners, unsubscribe one, and watch the other keep receiving messages. |
| Reconnects    | A server close with `1012` retries. Codes `1000` and `1008` stop retries.             |
| Heartbeat     | The client sends a `ping` while idle, and Hono answers with `pong`.                   |
| Cleanup       | `close()` keeps subscriptions. `dispose()` clears them.                               |

See the [@bubblesjs/ws guide](/en/packages/ws) for the full usage reference.
