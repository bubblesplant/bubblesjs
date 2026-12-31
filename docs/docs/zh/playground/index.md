# Playground

WebSocket 实验台在 BubblesJS 仓库的 `playground/ws` 目录中。Vue 3.6 前端连接 Hono WebSocket 服务，每一节都有可以操作的示例、对应代码和实时收发记录。

## 在本地运行

获取 [BubblesJS 源码](https://github.com/435012357/bubblesjs)，然后在仓库根目录运行：

```sh
vp install --frozen-lockfile
pnpm --dir playground/ws dev
```

打开 `http://localhost:5174`。开发时 Vite+ 会把页面的 `/ws` 转发给 Hono 服务。

## 试试这些操作

| 章节     | 可以观察到什么                                             |
| -------- | ---------------------------------------------------------- |
| 连接     | 同参数共用握手，换房间时先断开再连接。                     |
| 收发消息 | 发送 JSON 后看到服务端回显，断开后发送会返回 `false`。     |
| 事件订阅 | 注册两个监听器，退订其中一个后另一个继续接收消息。         |
| 自动重连 | 服务端用 `1012` 关闭时触发重连，用 `1000` 或 `1008` 结束。 |
| 心跳     | 空闲时客户端发送 `ping`，Hono 服务返回 `pong`。            |
| 清理     | `close()` 保留订阅，`dispose()` 清除订阅。                 |

完整用法见 [@bubblesjs/ws 文档](/packages/ws)。
