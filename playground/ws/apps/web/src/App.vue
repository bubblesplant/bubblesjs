<script setup lang="ts">
import { SocketStateEnum, WebSocketClient, type MessageType } from '@bubblesjs/ws'
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { chapters, type ChapterId } from './chapters'

type CloseCode = 1000 | 1008 | 1012
type DemoMessage =
  | MessageType<'echo', { text: string }>
  | MessageType<'disconnect', { code: CloseCode }>
type ServerMessage = MessageType<string, { room?: string }>
type LogKind = 'action' | 'event' | 'send' | 'receive' | 'error'
type ListenerName = 'A' | 'B'

const endpoint = new URL(import.meta.env.VITE_WS_URL || '/ws', window.location.href)
if (endpoint.protocol === 'http:') endpoint.protocol = 'ws:'
if (endpoint.protocol === 'https:') endpoint.protocol = 'wss:'
const endpointLabel = endpoint.host + endpoint.pathname

const ws = new WebSocketClient<DemoMessage>(endpoint.href, {
  connectTimeout: 10_000,
  reconnectInterval: 2_000,
  maxReconnectAttempts: 3,
  heartbeatInterval: 3_000,
})
ws.closeConsole()

const chapterId = ref<ChapterId>(readChapter())
const chapter = computed(() => chapters.find(({ id }) => id === chapterId.value) ?? chapters[0])
const room = ref('general')
const connectedRoom = ref('')
const message = ref('你好，WebSocket！')
const fixedUuid = ref(false)
const status = ref<'offline' | 'connecting' | 'open'>('offline')
const statusLabels = { offline: '未连接', connecting: '连接中', open: '已连接' }
const closeCases = [
  { code: 1012, label: '模拟服务重启' },
  { code: 1000, label: '正常结束' },
  { code: 1008, label: '服务拒绝' },
] as const
const listenerNames = ['A', 'B'] as const
const listeners = reactive<Record<ListenerName, { count: number; off?: () => void }>>({
  A: { count: 0 },
  B: { count: 0 },
})
const pongCount = ref(0)
const lastPongAt = ref('')
const copyMessage = ref('')
const entries = ref<{ id: number; at: string; kind: LogKind; label: string; detail?: string }[]>([])
const entryLabels = { action: '调用', event: '事件', send: '发送', receive: '接收', error: '失败' }
let nextEntryId = 0
let observing = false

function readChapter(): ChapterId {
  return chapters.find(({ id }) => `#${id}` === window.location.hash)?.id ?? 'connect'
}

function changeChapter() {
  chapterId.value = readChapter()
  copyMessage.value = ''
}

function time() {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function record(kind: LogKind, label: string, detail?: string) {
  entries.value.unshift({ id: ++nextEntryId, at: time(), kind, label, detail })
  if (entries.value.length > 60) entries.value.pop()
}

function parseFrame(data: unknown): ServerMessage | undefined {
  if (typeof data !== 'string') return
  try {
    return JSON.parse(data) as ServerMessage
  } catch {
    return undefined
  }
}

function syncStatus() {
  if (ws.readyState === SocketStateEnum.OPEN) {
    status.value = 'open'
  } else if (ws.readyState === SocketStateEnum.CONNECTING) {
    status.value = 'connecting'
  } else {
    status.value = 'offline'
    connectedRoom.value = ''
  }
}

function observeConnection() {
  if (observing) return
  observing = true

  ws.onopen(() => {
    syncStatus()
    record('event', 'open', '连接已打开，可以发送消息。')
  })
  ws.onmessage(({ data }) => {
    const frame = parseFrame(data)
    if (frame?.type === 'welcome' && typeof frame.content?.room === 'string') {
      connectedRoom.value = frame.content.room
    }
    if (frame?.type === 'pong') {
      pongCount.value++
      lastPongAt.value = time()
      if (chapterId.value !== 'heartbeat') return
    }
    record(frame?.type === 'error' ? 'error' : 'receive', frame?.type ?? 'message', String(data))
  })
  ws.onclose((event) => {
    syncStatus()
    record('event', `close ${event.code}`, event.reason || undefined)
  })
  ws.onerror(() => {
    syncStatus()
    record('error', 'WebSocket error', '检查 Hono 服务是否正在运行。')
  })
}

async function connect() {
  observeConnection()
  const params = new URLSearchParams({ room: room.value }).toString()
  record('action', `connect('${params}')`)
  const pending = ws.connect(params)
  syncStatus()
  try {
    const state = await pending
    record('action', 'connect() 完成', SocketStateEnum[state])
  } catch (error) {
    record('error', 'connect() 拒绝', error instanceof Error ? error.message : String(error))
  }
  syncStatus()
}

function transmit(frame: DemoMessage) {
  const sent = ws.send(frame)
  record(sent ? 'send' : 'error', `send() 返回 ${sent}`, JSON.stringify(frame))
}

function sendMessage() {
  transmit({
    type: 'echo',
    content: { text: message.value.trim() },
    ...(fixedUuid.value ? { uuid: 42 } : {}),
  })
}

function toggleListener(name: ListenerName) {
  const listener = listeners[name]
  if (listener.off) {
    listener.off()
    listener.off = undefined
    record('action', `退订监听器 ${name}`)
    return
  }

  listener.off = ws.onmessage(({ data }) => {
    if (parseFrame(data)?.type !== 'echo') return
    listener.count++
    record('event', `监听器 ${name} 收到回显`)
  })
  record('action', `注册监听器 ${name}`)
}

function closeConnection() {
  ws.close()
  syncStatus()
  record('action', 'close()', '已停止连接任务、重连和心跳，保留订阅。')
}

function disposeConnection() {
  ws.dispose()
  observing = false
  for (const name of listenerNames) listeners[name].off = undefined
  syncStatus()
  record('action', 'dispose()', '已关闭连接并清除订阅。')
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(chapter.value.code)
    copyMessage.value = '已复制'
  } catch {
    copyMessage.value = '请选中代码复制'
  }
}

onMounted(() => window.addEventListener('hashchange', changeChapter))
onUnmounted(() => {
  window.removeEventListener('hashchange', changeChapter)
  ws.dispose()
})
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="#connect">
        <span class="brand-mark" aria-hidden="true">ws</span>
        <span>WebSocket 实验台</span>
      </a>
      <div class="connection" aria-live="polite">
        <code class="endpoint" :title="endpoint.href">{{ endpointLabel }}</code>
        <span class="connection-state" :data-status="status">{{ statusLabels[status] }}</span>
        <span v-if="connectedRoom" class="connected-room" :title="connectedRoom">{{
          connectedRoom
        }}</span>
      </div>
    </div>
  </header>

  <div class="layout">
    <aside class="sidebar">
      <nav aria-label="实验章节">
        <h2>实验章节</h2>
        <ol class="chapter-links">
          <li v-for="(item, index) in chapters" :key="item.id">
            <a :href="`#${item.id}`" :aria-current="chapterId === item.id ? 'page' : undefined">
              <span class="chapter-number" aria-hidden="true">{{
                String(index + 1).padStart(2, '0')
              }}</span>
              {{ item.title }}
            </a>
          </li>
        </ol>
      </nav>
      <div class="sidebar-meta">
        <code>@bubblesjs/ws</code>
        <span>Vue 3.6 · Hono</span>
      </div>
    </aside>

    <main class="workspace">
      <div class="chapter-heading">
        <h1>{{ chapter.title }}</h1>
        <p>{{ chapter.description }}</p>
      </div>

      <div class="workbench">
        <section class="practice" aria-labelledby="practice-heading">
          <h2 id="practice-heading">动手试试</h2>

          <form v-if="chapter.id === 'connect'" class="exercise" @submit.prevent="connect">
            <label class="field">
              房间
              <select v-model="room">
                <option value="general">大厅 · general</option>
                <option value="dev">开发室 · dev</option>
              </select>
            </label>
            <div class="actions">
              <button class="primary" type="submit">连接</button>
              <button type="button" @click="closeConnection">断开</button>
            </div>
            <p class="hint">连上大厅后，选开发室再点连接。查看失败原因，然后断开并重新连接。</p>
          </form>

          <form v-else-if="chapter.id === 'send'" class="exercise" @submit.prevent="sendMessage">
            <label class="field">
              消息内容
              <input v-model="message" maxlength="256" />
            </label>
            <label class="checkbox">
              <input v-model="fixedUuid" type="checkbox" />
              指定 <code>uuid: 42</code>
            </label>
            <div class="actions">
              <button class="primary" :disabled="!message.trim()" type="submit">发送消息</button>
            </div>
            <p class="hint">连接时对照发送与回显。断开后也可以试发一次，查看返回值。</p>
          </form>

          <div v-else-if="chapter.id === 'events'" class="exercise">
            <div class="listener-list">
              <div v-for="name of listenerNames" :key="name" class="listener-row">
                <span>监听器 {{ name }}</span>
                <span class="listener-count">收到 {{ listeners[name].count }} 条</span>
                <button type="button" @click="toggleListener(name)">
                  {{ listeners[name].off ? `退订 ${name}` : `订阅 ${name}` }}
                </button>
              </div>
            </div>
            <div class="actions">
              <button
                class="primary"
                type="button"
                @click="transmit({ type: 'echo', content: { text: '监听器测试' } })"
              >
                发送测试消息
              </button>
            </div>
            <p class="hint">订阅 A 和 B，发送一次；再退订 A，发一次对比计数。</p>
          </div>

          <div v-else-if="chapter.id === 'reconnect'" class="exercise">
            <div class="close-codes">
              <button
                v-for="{ code, label } in closeCases"
                :key="code"
                :class="{ primary: code === 1012 }"
                type="button"
                @click="transmit({ type: 'disconnect', content: { code } })"
              >
                <code>{{ code }}</code> {{ label }}
              </button>
            </div>
            <p class="hint">连接后依次试不同关闭码。收到 1012 时约 2 秒后会出现下一次打开事件。</p>
          </div>

          <div v-else-if="chapter.id === 'heartbeat'" class="exercise">
            <dl class="heartbeat-sample">
              <div>
                <dt>空闲间隔</dt>
                <dd>3 秒</dd>
              </div>
              <div>
                <dt>收到 pong</dt>
                <dd>{{ pongCount }} 次</dd>
              </div>
              <div>
                <dt>最近收到</dt>
                <dd>{{ lastPongAt || '等待服务响应' }}</dd>
              </div>
            </dl>
            <div class="actions">
              <button type="button" @click="closeConnection">断开并停止心跳</button>
            </div>
            <p class="hint">
              连上后保持空闲，在日志中看服务回复的 <code>pong</code>。断开后计数停止。
            </p>
          </div>

          <div v-else class="exercise">
            <dl class="heartbeat-sample">
              <div>
                <dt>监听器 A</dt>
                <dd>{{ listeners.A.off ? '已订阅' : '未订阅' }}</dd>
              </div>
              <div>
                <dt>监听器 B</dt>
                <dd>{{ listeners.B.off ? '已订阅' : '未订阅' }}</dd>
              </div>
            </dl>
            <div class="actions">
              <button type="button" @click="closeConnection">关闭连接</button>
              <button type="button" @click="disposeConnection">销毁并清除订阅</button>
              <button class="primary" type="button" @click="connect">重新连接</button>
            </div>
            <p class="hint">
              先在<a href="#events">订阅与退订</a>添加监听器，再回来比较两种清理方式。
            </p>
          </div>

          <a
            v-if="status === 'offline' && chapter.id !== 'connect' && chapter.id !== 'cleanup'"
            class="connect-link"
            href="#connect"
            >打开连接章节</a
          >
        </section>

        <section class="source" aria-labelledby="source-heading">
          <div class="section-bar">
            <h2 id="source-heading">对应代码</h2>
            <button class="copy-button" type="button" @click="copyCode">复制代码</button>
          </div>
          <pre tabindex="0"><code>{{ chapter.code }}</code></pre>
          <p v-if="copyMessage" class="copy-feedback" role="status">{{ copyMessage }}</p>
        </section>
      </div>

      <section class="activity" aria-labelledby="activity-heading">
        <div class="activity-bar">
          <h2 id="activity-heading">事件日志</h2>
          <button type="button" :disabled="entries.length === 0" @click="entries = []">
            清空日志
          </button>
        </div>
        <div class="activity-scroll" role="log" aria-label="事件日志，最新在前" tabindex="0">
          <p v-if="entries.length === 0" class="activity-empty">
            执行一次操作，这里会显示实际的返回值和服务事件。
          </p>
          <ol v-else class="log-list">
            <li v-for="entry in entries" :key="entry.id" class="log-row">
              <time>{{ entry.at }}</time>
              <span class="entry-kind" :data-kind="entry.kind">{{ entryLabels[entry.kind] }}</span>
              <span class="entry-content">
                <strong>{{ entry.label }}</strong>
                <code v-if="entry.detail">{{ entry.detail }}</code>
              </span>
            </li>
          </ol>
        </div>
      </section>
    </main>
  </div>
</template>
