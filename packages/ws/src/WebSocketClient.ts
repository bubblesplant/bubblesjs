import type { MessageType, socketStateType, WebSocketClientOptions } from './types'
import { EventDispatcher } from './dispatcher'
import { SocketStateEnum } from './types'

const STABLE_CONNECTION_TIME = 10_000

export class WebSocketClient<Outgoing extends MessageType = MessageType> extends EventDispatcher {
  private readonly options: Required<WebSocketClientOptions>
  private socket?: WebSocket
  private params = ''
  private connecting?: Promise<SocketStateEnum.OPEN>
  private finishConnect?: (error?: Error) => void
  private reconnectTimer?: ReturnType<typeof setTimeout>
  private reconnectAttempts = 0
  private heartbeatTimer?: ReturnType<typeof setInterval>

  constructor(
    private readonly url: string,
    options: WebSocketClientOptions = {},
  ) {
    super()
    this.options = {
      connectTimeout: options.connectTimeout ?? 10_000,
      reconnectInterval: options.reconnectInterval ?? 10_000,
      maxReconnectAttempts: options.maxReconnectAttempts ?? 5,
      heartbeatInterval: options.heartbeatInterval ?? 30_000,
    }
  }

  get readyState(): socketStateType {
    return this.socket?.readyState
  }

  onopen(callback: (event: Event) => void) {
    return this.addEventListener('open', callback)
  }

  onmessage(callback: (event: MessageEvent) => void) {
    return this.addEventListener('message', callback)
  }

  onclose(callback: (event: CloseEvent) => void) {
    return this.addEventListener('close', callback)
  }

  onerror(callback: (event: Event) => void) {
    return this.addEventListener('error', callback)
  }

  public connect(params = this.params): Promise<SocketStateEnum.OPEN> {
    if (this.socket && params !== this.params) {
      return Promise.reject(new Error('连接参数已变化，请先调用 close()'))
    }
    if (this.connecting) return this.connecting
    if (this.readyState === SocketStateEnum.OPEN) {
      return Promise.resolve(SocketStateEnum.OPEN)
    }
    if (this.socket) return Promise.reject(new Error('WebSocket 正在关闭，请等待 onclose'))

    this.cancelReconnect()
    this.reconnectAttempts = 0
    this.params = params
    return this.openSocket()
  }

  public send(message: Outgoing): boolean {
    const socket = this.socket
    if (socket?.readyState !== SocketStateEnum.OPEN) return false

    const uuid = message.uuid ?? Math.floor(Math.random() * 10 ** 10)
    socket.send(JSON.stringify({ ...message, uuid }))
    return true
  }

  public close(): socketStateType {
    const socket = this.socket
    const state = this.readyState
    this.socket = undefined
    this.params = ''
    this.finishConnect?.(new Error('WebSocket 连接已取消'))
    this.cancelReconnect()
    this.stopHeartbeat()
    socket?.close()
    return state
  }

  public dispose(): void {
    this.close()
    this.clearEventListeners()
  }

  private openSocket(): Promise<SocketStateEnum.OPEN> {
    const separator = this.url.includes('?') ? '&' : '?'
    const url = this.params ? `${this.url}${separator}${this.params}` : this.url

    let socket: WebSocket
    try {
      socket = new WebSocket(url)
    } catch (error) {
      return Promise.reject(error)
    }

    this.socket = socket
    const connecting = new Promise<SocketStateEnum.OPEN>((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.socket = undefined
        this.finishConnect?.(new Error('WebSocket 连接超时'))
        socket.close()
        this.scheduleReconnect()
        this.dispatchEvent('error', new Event('error'))
      }, this.options.connectTimeout)

      this.finishConnect = (error) => {
        clearTimeout(timeout)
        this.connecting = undefined
        this.finishConnect = undefined
        if (error) reject(error)
        else resolve(SocketStateEnum.OPEN)
      }
    })
    this.connecting = connecting
    this.bindSocket(socket)
    return connecting
  }

  private bindSocket(socket: WebSocket): void {
    let openedAt: number | undefined

    socket.onopen = (event) => {
      if (this.socket !== socket) return
      openedAt = Date.now()
      this.finishConnect?.()
      this.resetHeartbeat(socket)
      this.log('WebSocket', '连接成功')
      this.dispatchEvent('open', event)
    }

    socket.onmessage = (event) => {
      if (this.socket !== socket) return
      this.resetHeartbeat(socket)
      this.dispatchEvent('message', event)
    }

    socket.onerror = (event) => {
      if (this.socket === socket) this.dispatchEvent('error', event)
    }

    socket.onclose = (event) => {
      if (this.socket !== socket) return
      this.socket = undefined
      this.finishConnect?.(new Error(`WebSocket 连接已关闭（${event.code}）`))
      this.stopHeartbeat()
      if (openedAt !== undefined && Date.now() - openedAt >= STABLE_CONNECTION_TIME) {
        this.reconnectAttempts = 0
      }
      if (event.code !== 1000 && event.code !== 1008) this.scheduleReconnect()
      this.dispatchEvent('close', event)
    }
  }

  private scheduleReconnect(): void {
    const { maxReconnectAttempts, reconnectInterval } = this.options
    if (this.reconnectAttempts >= maxReconnectAttempts) {
      this.log('WebSocket', '已达到最大重连次数')
      return
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined
      this.reconnectAttempts++
      this.log('WebSocket', `尝试重连 (${this.reconnectAttempts}/${maxReconnectAttempts})`)
      void this.openSocket().catch(() => this.log('WebSocket', '重连未成功'))
    }, reconnectInterval)
  }

  private cancelReconnect(): void {
    clearTimeout(this.reconnectTimer)
    this.reconnectTimer = undefined
  }

  private resetHeartbeat(socket: WebSocket): void {
    this.stopHeartbeat()
    const { heartbeatInterval } = this.options
    if (!heartbeatInterval) return
    this.heartbeatTimer = setInterval(() => {
      if (socket.readyState === SocketStateEnum.OPEN) {
        socket.send(JSON.stringify({ type: 'ping', content: {} }))
      }
    }, heartbeatInterval)
  }

  private stopHeartbeat(): void {
    clearInterval(this.heartbeatTimer)
    this.heartbeatTimer = undefined
  }
}
