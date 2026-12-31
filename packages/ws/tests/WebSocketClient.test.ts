import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { SocketStateEnum, WebSocketClient } from '../src/index'

const reconnectDelay = 10_000
const heartbeatDelay = 30_000

class FakeWebSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  static readonly instances: FakeWebSocket[] = []

  readyState: number = FakeWebSocket.CONNECTING
  readonly url: string
  readonly sent: string[] = []
  onopen?: (event: Event) => void
  onerror?: (event: Event) => void
  onclose?: (event: CloseEvent) => void
  onmessage?: (event: MessageEvent) => void

  constructor(url: string | URL) {
    super()
    this.url = String(url)
    FakeWebSocket.instances.push(this)
  }

  open() {
    this.readyState = FakeWebSocket.OPEN
    this.emit(new Event('open'), this.onopen)
  }

  fail() {
    this.readyState = FakeWebSocket.CLOSED
    this.emit(new Event('error'), this.onerror)
    this.disconnect()
  }

  disconnect(code = 1006) {
    this.readyState = FakeWebSocket.CLOSED
    const event = Object.assign(new Event('close'), { code }) as CloseEvent
    this.emit(event, this.onclose)
  }

  receive(data: string) {
    this.emit(new MessageEvent('message', { data }), this.onmessage)
  }

  close() {
    if (this.readyState < FakeWebSocket.CLOSING) this.readyState = FakeWebSocket.CLOSING
  }

  send(data: string) {
    this.sent.push(data)
  }

  private emit<EventType extends Event>(event: EventType, handler?: (event: EventType) => void) {
    handler?.(event)
    this.dispatchEvent(event)
  }
}

let client: WebSocketClient

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeWebSocket)
  FakeWebSocket.instances.length = 0
  client = new WebSocketClient('wss://example.test/ws?channel=chat')
})

afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function openSocket(params?: string) {
  const pending = client.connect(params)
  const socket = FakeWebSocket.instances[FakeWebSocket.instances.length - 1]
  socket.open()
  await pending
  return socket
}

it.each(['error', 'close'] as const)('握手以 %s 结束时拒绝，并安排重连', async (event) => {
  const pending = client.connect()
  const onError = vi.fn(() => client.connect())
  const onClose = vi.fn()
  client.onerror(onError)
  client.onclose(onClose)
  const rejected = expect(pending).rejects.toThrow()
  const [socket] = FakeWebSocket.instances
  if (event === 'error') socket.fail()
  else socket.disconnect()
  await rejected

  if (event === 'error') expect(onError).toHaveReturnedWith(pending)
  expect(onClose).toHaveBeenCalledTimes(1)

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(2)
  FakeWebSocket.instances[1].open()
})

it('握手超时会拒绝、断开该连接，并安排重连', async () => {
  const rejected = expect(client.connect()).rejects.toThrow()
  await vi.advanceTimersByTimeAsync(10_000)
  await rejected
  expect(FakeWebSocket.instances[0].readyState).toBe(FakeWebSocket.CLOSING)

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(2)
  FakeWebSocket.instances[1].open()
})

it('最多自动重连五次', async () => {
  const rejected = expect(client.connect()).rejects.toThrow()
  FakeWebSocket.instances[0].disconnect()
  await rejected

  for (let attempt = 1; attempt <= 5; attempt++) {
    await vi.advanceTimersByTimeAsync(reconnectDelay)
    expect(FakeWebSocket.instances).toHaveLength(attempt + 1)
    FakeWebSocket.instances[attempt].disconnect()
  }

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(6)
})

it('连接中重复调用 connect 会共享同一次握手', async () => {
  const pending = client.connect('room=first')
  expect(client.readyState).toBe(SocketStateEnum.CONNECTING)
  expect(client.connect('room=first')).toBe(pending)
  expect(client.connect()).toBe(pending)
  expect(FakeWebSocket.instances).toHaveLength(1)
  FakeWebSocket.instances[0].open()
  await expect(pending).resolves.toBe(SocketStateEnum.OPEN)
  expect(client.readyState).toBe(SocketStateEnum.OPEN)
})

it('切换连接参数需要先关闭当前连接', async () => {
  const pending = client.connect('room=first')
  await expect(client.connect('room=second')).rejects.toThrow()
  FakeWebSocket.instances[0].open()
  await pending

  await expect(client.connect('room=second')).rejects.toThrow()
  expect(FakeWebSocket.instances).toHaveLength(1)
  client.close()
  expect(client.readyState).toBeUndefined()

  const secondSocket = await openSocket('room=second')
  expect(new URL(secondSocket.url).searchParams.get('room')).toBe('second')
})

it('主动关闭会取消握手和后续重连，不清理订阅', async () => {
  const onOpen = vi.fn()
  const onClose = vi.fn()
  client.onopen(onOpen)
  client.onclose(onClose)
  const rejected = expect(client.connect()).rejects.toThrow()
  const [socket] = FakeWebSocket.instances
  client.close()
  expect(socket.readyState).toBe(FakeWebSocket.CLOSING)
  socket.disconnect(1000)
  await rejected

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(1)
  expect(onClose).not.toHaveBeenCalled()
  await openSocket()
  expect(onOpen).toHaveBeenCalledTimes(1)
})

it('自动重连保留查询参数，主动关闭可以取消已安排的重连', async () => {
  const socket = await openSocket('token=demo')
  socket.disconnect()
  await vi.advanceTimersByTimeAsync(reconnectDelay)

  const retrySocket = FakeWebSocket.instances[1]
  const { searchParams } = new URL(retrySocket.url)
  expect(searchParams.get('channel')).toBe('chat')
  expect(searchParams.get('token')).toBe('demo')
  retrySocket.open()
  retrySocket.disconnect()
  client.close()

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(2)
})

it.each([1000, 1008])('服务端以 %i 关闭时不自动重连', async (code) => {
  const onClose = vi.fn()
  client.onclose(onClose)
  const socket = await openSocket()
  socket.disconnect(code)

  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ code }))
  expect(FakeWebSocket.instances).toHaveLength(1)
})

it('反复连上后立即断开也受重连次数限制', async () => {
  const retryDelay = 5
  client = new WebSocketClient('wss://example.test/ws', {
    maxReconnectAttempts: 2,
    reconnectInterval: retryDelay,
  })
  const socket = await openSocket()
  socket.disconnect(1012)

  for (let attempt = 1; attempt <= 2; attempt++) {
    await vi.advanceTimersByTimeAsync(retryDelay)
    expect(FakeWebSocket.instances).toHaveLength(attempt + 1)
    FakeWebSocket.instances[attempt].open()
    FakeWebSocket.instances[attempt].disconnect(1012)
  }

  await vi.advanceTimersByTimeAsync(retryDelay)
  expect(FakeWebSocket.instances).toHaveLength(3)
})

it('连接稳定十秒后断开，会重新计算重连次数', async () => {
  const retryDelay = 5
  client = new WebSocketClient('wss://example.test/ws', {
    maxReconnectAttempts: 1,
    reconnectInterval: retryDelay,
  })
  const socket = await openSocket()
  socket.disconnect(1012)
  await vi.advanceTimersByTimeAsync(retryDelay)

  FakeWebSocket.instances[1].open()
  await vi.advanceTimersByTimeAsync(10_000)
  FakeWebSocket.instances[1].disconnect(1012)
  await vi.advanceTimersByTimeAsync(retryDelay)
  expect(FakeWebSocket.instances).toHaveLength(3)
})

it('onopen 内可发送，离线返回 false，发送不改入参', async () => {
  const message = Object.freeze({ type: 'message', content: { text: 'hi' } } as const)
  const withId = Object.freeze({ ...message, uuid: 42 })
  const onOpen = vi.fn(() => client.send(withId))
  client.onopen(onOpen)
  expect(client.send(message)).toBe(false)

  const socket = await openSocket()
  expect(onOpen).toHaveReturnedWith(true)
  expect(JSON.parse(socket.sent[0])).toEqual(withId)
  expect(client.send(message)).toBe(true)
  expect(JSON.parse(socket.sent[1])).toEqual({ ...message, uuid: expect.any(Number) })
})

it('onopen 回调抛错会被报告，后续监听与握手继续', async () => {
  const reportError = vi.fn()
  vi.stubGlobal('reportError', reportError)
  const error = new Error('业务回调出错')
  client.onopen(() => {
    throw error
  })
  const onOpen = vi.fn()
  client.onopen(onOpen)
  const pending = client.connect()

  FakeWebSocket.instances[0].open()
  await expect(pending).resolves.toBe(SocketStateEnum.OPEN)
  expect(reportError).toHaveBeenCalledWith(error)
  expect(onOpen).toHaveBeenCalledTimes(1)
})

it('各类事件均可独立取消订阅', async () => {
  const subscriptions = [
    client.onopen.bind(client),
    client.onmessage.bind(client),
    client.onerror.bind(client),
    client.onclose.bind(client),
  ].map((subscribe) => {
    const removed = vi.fn()
    const retained = vi.fn()
    const off = subscribe(removed)
    subscribe(retained)
    off()
    return { removed, retained }
  })

  const socket = await openSocket()
  socket.receive('hello')
  socket.fail()

  for (const { removed, retained } of subscriptions) {
    expect(removed).not.toHaveBeenCalled()
    expect(retained).toHaveBeenCalledTimes(1)
  }
})

it('旧退订函数不会移除同一个回调的新订阅', async () => {
  const onMessage = vi.fn()
  const off = client.onmessage(onMessage)
  client.onmessage(onMessage)
  const socket = await openSocket()
  socket.receive('first')
  expect(onMessage).toHaveBeenCalledTimes(2)

  off()
  off()
  socket.receive('second')
  expect(onMessage).toHaveBeenCalledTimes(3)
})

it('dispose 清除订阅，旧连接的关闭事件不会影响新连接', async () => {
  const onMessage = vi.fn()
  client.onmessage(onMessage)
  const oldSocket = await openSocket()
  client.dispose()
  expect(oldSocket.readyState).toBe(FakeWebSocket.CLOSING)

  const socket = await openSocket()
  oldSocket.disconnect(1000)
  socket.receive('hello')
  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(onMessage).not.toHaveBeenCalled()
  expect(FakeWebSocket.instances).toHaveLength(2)
})

it('收到消息后重新计时，断线时清理心跳', async () => {
  const socket = await openSocket()
  await vi.advanceTimersByTimeAsync(heartbeatDelay - 1)
  socket.receive('hello')
  await vi.advanceTimersByTimeAsync(heartbeatDelay - 1)
  expect(socket.sent).toEqual([])

  await vi.advanceTimersByTimeAsync(1)
  expect(socket.sent.map((message) => JSON.parse(message))).toEqual([{ type: 'ping', content: {} }])
  socket.disconnect()
  expect(vi.getTimerCount()).toBe(1)
})

it('可以关闭心跳和自动重连', async () => {
  client = new WebSocketClient('wss://example.test/ws', {
    heartbeatInterval: false,
    maxReconnectAttempts: 0,
  })
  const socket = await openSocket()
  await vi.advanceTimersByTimeAsync(heartbeatDelay)
  expect(socket.sent).toEqual([])

  socket.disconnect(1012)
  await vi.advanceTimersByTimeAsync(reconnectDelay)
  expect(FakeWebSocket.instances).toHaveLength(1)
})
