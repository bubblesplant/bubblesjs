# WebSocket 实验台

逐章体验 `@bubblesjs/ws` 的连接、消息收发、事件退订、自动重连、心跳和销毁。每章都有可执行的操作、对应的 TypeScript 写法和实时事件记录。

- [`apps/web`](./apps/web) 用 Vue `3.6.0-rc.21` 和 Vite+，直接依赖工作区里的 `@bubblesjs/ws`。
- [`apps/server`](./apps/server) 用 Hono 提供 `/ws`。它演示房间参数、消息回显和关闭码，并回复心跳 `ping`。

## 开发

使用 Node.js 22.18 或更新版本，在仓库根目录执行：

```sh
vp install --frozen-lockfile
pnpm --dir playground/ws dev
```

打开 <http://localhost:5174>。开发服务把 `/ws` 代理到本地 Hono 的 `127.0.0.1:8787`。`dev` 会先构建 SDK，再启动两个应用。

## 发布

从仓库根目录安装完整依赖、构建并启动：

```sh
pnpm install --frozen-lockfile --prod=false
pnpm --dir playground/ws build:demo
pnpm --dir playground/ws start
```

`build:demo` 先构建 SDK，再构建 Vue 页面。Hono 从同一个地址提供页面、`/ws` 和 `/health`，本地可在 <http://127.0.0.1:8787> 预览构建产物。

部署到 Node.js 服务时，把启动命令设为 `pnpm --dir playground/ws start`，设置 `HOST=0.0.0.0`，`PORT` 可由平台传入。公网入口要支持 HTTPS 和 WebSocket Upgrade，浏览器会从页面协议选择 `ws://` 或 `wss://`。

前端也可以独立部署。构建前设置 `VITE_WS_URL` 为 Hono 服务的完整 `wss://…/ws` 地址，发布 `apps/web/dist`。静态托管仅负责页面，Hono 仍需部署到支持 WebSocket 的服务上。
