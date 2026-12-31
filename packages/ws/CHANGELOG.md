# @bubblesjs/ws

## 0.1.0

### Minor Changes

- [`91f43e1`](https://github.com/bubblesplant/bubblesjs/commit/91f43e18c34dfe4dba5116f7ba1d4f30c54c651c) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 完善浏览器 WebSocket 客户端的连接、重连和事件订阅。连接中修改查询参数会提示先断开，重连会识别正常关闭和策略拒绝，并限制连续短连的尝试次数。支持自定义消息类型和可选的连接策略。
  
  升级时请处理 `connect()` 的失败。`close()` 保留订阅，清理全部订阅用 `dispose()`；`send()` 返回是否提交给浏览器，生成的 `uuid` 只写入发出的副本。

## 0.0.2

### Patch Changes

- [`b3eb07d`](https://github.com/bubblesplant/bubblesjs/commit/b3eb07d2547b38b9b18dfc687a1bfdd689a80be6) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 发版测试
