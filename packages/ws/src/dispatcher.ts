class Log {
  private logging = true
  log(title: string, text: string) {
    if (!this.logging) return
    if ((import.meta as ImportMeta & { env?: { MODE?: string } }).env?.MODE === 'production') return
    const color = '#ff4d4f'
    console.log(
      `%c ${title} %c ${text} %c`,
      `background:${color};border:1px solid ${color}; padding: 1px; border-radius: 2px 0 0 2px; color: #fff;`,
      `border:1px solid ${color}; padding: 1px; border-radius: 0 2px 2px 0; color: ${color};`,
      'background:transparent',
    )
  }
  closeConsole() {
    this.logging = false
  }
}

export type dispatchEventType = 'open' | 'message' | 'close' | 'error'

type Listener<EventType extends dispatchEventType> = (
  this: EventDispatcher,
  event: WebSocketEventMap[EventType],
) => void

export class EventDispatcher extends Log {
  private listeners: { [EventType in dispatchEventType]: Set<Listener<EventType>> } = {
    open: new Set(),
    message: new Set(),
    close: new Set(),
    error: new Set(),
  }

  protected addEventListener<EventType extends dispatchEventType>(
    type: EventType,
    listener: Listener<EventType>,
  ): () => void {
    const listeners = this.listeners[type]
    const subscription: Listener<EventType> = (event) => listener.call(this, event)
    listeners.add(subscription)
    return () => {
      listeners.delete(subscription)
    }
  }

  protected removeEventListener(type: dispatchEventType) {
    this.listeners[type].clear()
  }

  protected clearEventListeners() {
    for (const listeners of Object.values(this.listeners)) {
      listeners.clear()
    }
  }

  protected dispatchEvent<EventType extends dispatchEventType>(
    type: EventType,
    event: WebSocketEventMap[EventType],
  ) {
    const listeners = this.listeners[type]
    const snapshot = Array.from(listeners)
    for (const listener of snapshot) {
      if (!listeners.has(listener)) continue
      try {
        listener.call(this, event)
      } catch (error) {
        if (typeof globalThis.reportError === 'function') globalThis.reportError(error)
        else console.error(error)
      }
    }
  }
}
