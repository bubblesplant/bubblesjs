# Nuxt + Vite+ + Antfu ESLint

基于 `vp create nuxt` 生成的 Nuxt Minimal Starter。

## 开始开发

新项目先初始化 Git，再安装依赖并启动开发服务器。

```bash
git init
pnpm install
pnpm dev
```

## Antdv Next

在使用的 Vue 文件中显式导入组件和图标。

```vue
<script setup lang="ts">
import { HomeOutlined } from '@antdv-next/icons'
import { Button } from 'antdv-next'
</script>

<template>
  <Button type="primary">
    <HomeOutlined />
    首页
  </Button>
</template>
```

## HTTP 请求

在页面或普通 API 模块中从 `~/utils/request` 导入请求器。`request.Get('/users')` 默认请求 `/api/users`。通过环境变量 `NUXT_PUBLIC_API_BASE` 修改默认地址，也可以用 `request({ baseURL })` 创建一个独立配置的请求器。

```ts
import request from '~/utils/request'

interface User {
  id: number
  name: string
}

export function getUsers(signal?: AbortSignal) {
  return request.Get<User[]>('/users', {
    params: { page: 1 },
    signal
  })
}
```

首屏取数可以用 `useAsyncData('users', (_, { signal }) => getUsers(signal))`，SSR 的结果会随页面传给浏览器。SSR 调用同站 API 时会带上当前页面请求的 Cookie 和 Authorization，调用外部 API 时只使用显式配置的请求头。

提交表单等操作可以直接用 `await request.Post<User>('/users', { name: 'Tom' })`。请求器还支持 `Put`、`Patch`、`Delete`、`Head`、`Options` 和 `Request({ url, method, data })`。每个方法都返回 Alova `Method`，也可以使用 `.send()` 和 `.abort()`。

在普通异步函数中如果需要先等待其他任务再创建请求，可以在页面 `setup` 中用 `const api = request()` 取得当前应用的 Alova 实例，将 `api` 传给该函数。

- 默认从 `{ code, data, msg }` 读取业务码。HTTP 2xx 且业务码为 `200` 时返回 `data`。可以通过 `request({ codeMap, responseCodeKey, responseDataKey, responseMessageKey })` 适配其它协议。
- 单次请求设置 `meta: { isWrapped: false }` 可获取完整响应体。使用 `Get<Response>(url, { meta: { isTransformResponse: false } })` 可读取原始 `Response` 及响应头，通过 `.json()`、`.text()` 或 `.blob()` 读取响应体。
- `RequestError` 提供 `status`、`code` 和 `data`。通过 `request({ onUnauthorized })` 接管 HTTP 或业务码 `401`。应用有登录页时，可以使用 `onUnauthorized: () => navigateTo('/login')`。
- `commonHeaders` 可为每次请求动态生成公共请求头，值为 `null` 或 `undefined` 的头会被省略，单次请求的 `headers` 优先。`successMessageFunc` 和 `errorMessageFunc` 可在客户端接入 Antdv Next 的 `message`。配置回调后，错误提示默认开启，成功提示通过 `meta.isShowSuccessMessage` 开启。
- 模板默认关闭 Alova 响应缓存。公共接口可以用 `cacheFor: { mode: 'restore', expire: 10 * 60 * 1000 }` 开启十分钟缓存，浏览器使用本地存储，SSR 使用当前实例的内存缓存。

## 代码检查和格式化

`pnpm lint` 检查代码。`pnpm lint:fix` 按 Antfu ESLint 规则格式化并修复代码。

在独立的 `.js` 文件中使用 Nuxt 自动导入的函数时，可以从 `#imports` 显式引入，例如 `import { useState } from '#imports'`。

安装依赖时，Vite+ 会为当前 Git 仓库安装 pre-commit hook。提交时，`vp staged` 会用 ESLint 修复暂存文件并更新暂存区。如果安装依赖时项目还没有初始化 Git，在 `git init` 后运行 `pnpm run prepare` 即可安装 hook。

## 生产构建

```bash
pnpm build
pnpm preview
```

部署方式见 [Nuxt 文档](https://nuxt.com/docs/4.x/getting-started/deployment)。
