export enum SocketStateEnum {
  CONNECTING = 0,
  OPEN = 1,
  CLOSING = 2,
  CLOSED = 3,
}

export type socketStateType = SocketStateEnum | undefined
export type websocketContentType = 'connect' | 'ping' | 'pong' | 'message' | 'close'
export type websocketContent = MessageType<websocketContentType>

export type MessageType<Type extends string = string, Content = unknown> = {
  type: Type
  content: Content
  uuid?: number
}

export type WebSocketClientOptions = {
  connectTimeout?: number
  reconnectInterval?: number
  maxReconnectAttempts?: number
  heartbeatInterval?: number | false
}
