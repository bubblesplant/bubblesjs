import type { AlovaDefaultCacheAdapter, AlovaGlobalCacheAdapter, AlovaRequestAdapter } from 'alova'
import type { FetchRequestInit } from 'alova/fetch'
import type { VueHookExportType } from 'alova/vue'
import type { NuxtApp } from '#app'
import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import nuxtHook from 'alova/nuxt'
import { $fetch, tryUseNuxtApp, useNuxtApp, useRequestHeaders, useRuntimeConfig } from '#imports'

export interface RequestMeta {
  isWrapped?: boolean
  isTransformResponse?: boolean
  isShowSuccessMessage?: boolean
  isShowErrorMessage?: boolean
}

declare module 'alova' {
  interface AlovaCustomTypes {
    meta: RequestMeta
  }
}

export interface RequestDefaults {
  baseURL?: string
  timeout?: number
  meta?: RequestMeta
  codeMap?: {
    success?: readonly ResponseCode[]
    unauthorized?: readonly ResponseCode[]
  }
  responseCodeKey?: string
  responseDataKey?: string
  responseMessageKey?: string
  commonHeaders?: () => RequestHeaders | Promise<RequestHeaders>
  successMessageFunc?: (message: string) => void
  errorMessageFunc?: (message: string) => void
  onUnauthorized?: (error: RequestError) => unknown
}

type RequestHeaders = HeadersInit | Record<string, string | null | undefined>
type ResponseCode = string | number
type ResponseType = 'arrayBuffer' | 'blob' | 'json' | 'stream' | 'text'
type RequestFetchOptions = FetchRequestInit & { responseType?: ResponseType }
export type RequestInstance = ReturnType<typeof createAlova<
  RequestFetchOptions,
  Response,
  Headers,
  AlovaDefaultCacheAdapter,
  AlovaGlobalCacheAdapter,
  VueHookExportType<unknown>
>>
type RequestMethods = Pick<RequestInstance, 'Get' | 'Post' | 'Put' | 'Patch' | 'Delete' | 'Head' | 'Options' | 'Request'>
export type RequestClient = (() => RequestInstance) & RequestMethods

interface RequestErrorDetails {
  status?: number
  code?: ResponseCode
  data?: unknown
  cause?: unknown
}

export class RequestError extends Error {
  readonly status?: number
  readonly code?: ResponseCode
  readonly data?: unknown

  constructor(message: string, { status, code, data, cause }: RequestErrorDetails = {}) {
    super(message, { cause })
    this.name = 'RequestError'
    this.status = status
    this.code = code
    this.data = data
  }
}

const statesHook = nuxtHook({ nuxtApp: useNuxtApp })
const serverStorage: AlovaGlobalCacheAdapter = {
  get: () => undefined,
  set: () => undefined,
  remove: () => undefined,
  clear: () => undefined,
}

function createRequestAdapter(
  sessionHeaders: Record<string, string | undefined>,
): AlovaRequestAdapter<RequestFetchOptions, Response, Headers> {
  return (elements, method) => {
    const userSignal = method.config.signal
    const hasContentType = new Headers(method.config.headers).has('content-type')
    const adapter = adapterFetch({
      customFetch: (input, init) => {
        const signal
          = userSignal && init?.signal
            ? AbortSignal.any([userSignal, init.signal])
            : (userSignal ?? init?.signal)
        const body = init?.body
        const headers = new Headers(init?.headers)
        if (!hasContentType && typeof body !== 'string')
          headers.delete('content-type')

        if (import.meta.client || typeof input !== 'string' || !/^\/(?![\\/])/.test(input) || /[\\\t\r\n]/.test(input))
          return fetch(input, { ...init, headers, signal })

        let redirect = init?.redirect
        for (const [name, value] of Object.entries(sessionHeaders)) {
          if (init?.credentials !== 'omit' && value && !headers.has(name)) {
            headers.set(name, value)
            // Keep credentials on the original Nitro request if the API redirects.
            redirect = 'manual'
          }
        }
        const nitroFetch = ($fetch as typeof $fetch & { native: typeof fetch }).native
        // Encode Web bodies with the matching Content-Type, including multipart boundaries.
        const payload = body && typeof body !== 'string'
          ? new Response(body, { headers })
          : undefined
        // Alova's method config can contain a URL that would override Nitro's request path.
        return nitroFetch(input, {
          method: init?.method,
          body: payload?.body ?? body,
          headers: payload?.headers ?? headers,
          signal,
          redirect,
        })
      },
    })
    return adapter(elements, method)
  }
}

function toHeaders(values?: RequestHeaders) {
  if (values instanceof Headers || Array.isArray(values))
    return new Headers(values)

  const headers = new Headers()
  for (const [name, value] of Object.entries(values ?? {})) {
    if (value != null)
      headers.set(name, value)
  }
  return headers
}

function serializeParams(params: Record<string, unknown>) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    for (const item of Array.isArray(value)
      ? value
      : [value]) {
      if (item !== undefined) {
        query.append(name, item === null
          ? ''
          : String(item))
      }
    }
  }
  return query.toString()
}

async function readResponse(response: Response, type?: ResponseType): Promise<unknown> {
  if (!response.body)
    return undefined
  if (type === 'arrayBuffer')
    return response.arrayBuffer()
  if (type === 'blob')
    return response.blob()
  if (type === 'stream')
    return response.body

  const text = await response.text()
  if (!text || type === 'text')
    return text || undefined

  const contentType = response.headers.get('content-type') ?? ''
  if (type === 'json' || /[/+]json\b/i.test(contentType)) {
    try {
      return JSON.parse(text)
    }
    catch (cause) {
      if (response.ok)
        throw cause
    }
  }
  return text
}

function matchesCode(code: ResponseCode | undefined, expected: readonly ResponseCode[]) {
  return code !== undefined && expected.some(value => String(value) === String(code))
}

function createRequest(nuxtApp: NuxtApp, defaults: RequestDefaults, id?: string): RequestInstance {
  const runtimeBase = useRuntimeConfig().public.apiBase
  const apiBase = defaults.baseURL ?? (typeof runtimeBase === 'string'
    ? runtimeBase
    : '/api')
  const sessionHeaders = useRequestHeaders(['cookie', 'authorization'])
  const { meta: defaultMeta = {}, onUnauthorized } = defaults
  const successCodes = defaults.codeMap?.success ?? [200]
  const unauthorizedCodes = defaults.codeMap?.unauthorized ?? [401]

  async function reject(
    error: RequestError,
    meta?: RequestMeta,
    unauthorized = false,
  ): Promise<never> {
    if (unauthorized && onUnauthorized)
      await nuxtApp.runWithContext(() => onUnauthorized(error))
    if (
      import.meta.client
        && (meta?.isShowErrorMessage ?? defaultMeta.isShowErrorMessage ?? true)
    ) {
      defaults.errorMessageFunc?.(error.message)
    }
    throw error
  }

  function rejectCause(cause: unknown, { config, meta }: { config: RequestFetchOptions, meta?: RequestMeta }, status?: number) {
    if (config.signal?.aborted || (cause instanceof Error && cause.name === 'AbortError'))
      throw cause

    const message = cause instanceof Error
      ? cause.message
      : '请求失败'
    return reject(new RequestError(status === undefined
      ? message
      : '响应解析失败', { cause, status }), meta, status === 401)
  }

  const request: RequestInstance = createAlova({
    id,
    baseURL: apiBase,
    timeout: defaults.timeout,
    statesHook,
    requestAdapter: createRequestAdapter(sessionHeaders),
    cacheFor: null,
    cacheLogger: false,
    // Restore mode falls back to the per-instance memory cache during SSR.
    l2Cache: import.meta.server
      ? serverStorage
      : undefined,
    shareRequest: false,
    async beforeRequest(method) {
      const headers = toHeaders(await defaults.commonHeaders?.())
      toHeaders(method.config.headers).forEach((value, name) => headers.set(name, value))
      method.config.headers = Object.fromEntries(headers)

      const { params } = method.config
      if (params && typeof params !== 'string')
        method.config.params = serializeParams(params)
    },
    responded: {
      async onSuccess(response, method) {
        const { ok, status } = response
        const { meta } = method
        if (ok && (meta?.isTransformResponse ?? defaultMeta.isTransformResponse) === false)
          return response

        const data = await readResponse(response, ok ? method.config.responseType : undefined)
          .catch(cause => rejectCause(cause, method, status))
        const fields = data && typeof data === 'object' && !Array.isArray(data)
          ? data as Record<string, unknown>
          : undefined
        const value = fields?.[defaults.responseCodeKey ?? 'code']
        const code = typeof value === 'number' || typeof value === 'string'
          ? value
          : undefined
        const message = [fields?.[defaults.responseMessageKey ?? 'msg'], fields?.message, fields?.msg]
          .find(value => typeof value === 'number' || (typeof value === 'string' && value.trim()))
        const responseMessage = message === undefined
          ? undefined
          : String(message)
        const isWrapped = meta?.isWrapped ?? defaultMeta.isWrapped ?? true
        if (!ok || (isWrapped && data !== undefined && !matchesCode(code, successCodes))) {
          const fallback = ok
            ? '服务异常'
            : `请求失败（HTTP ${status}）`
          const unauthorized = status === 401 || (ok && matchesCode(code, unauthorizedCodes))
          return reject(new RequestError(responseMessage ?? fallback, { status, code, data }), meta, unauthorized)
        }

        if (import.meta.client && (meta?.isShowSuccessMessage ?? defaultMeta.isShowSuccessMessage))
          defaults.successMessageFunc?.(responseMessage ?? '操作成功')

        return isWrapped
          ? fields?.[defaults.responseDataKey ?? 'data']
          : data
      },
      onError(cause: unknown, method) {
        return rejectCause(cause, method)
      },
    },
  })

  if (import.meta.server) {
    // Alova 3.5.5 exposes destroy at runtime but omits it from the published declaration.
    const disposable = request as typeof request & { destroy?: () => void }
    const dispose = () => disposable.destroy?.()
    nuxtApp.hooks.hookOnce('app:rendered', dispose)
    nuxtApp.hooks.hookOnce('app:error', dispose)
  }

  return request
}

function createRequestClient(defaults: RequestDefaults, id?: string): RequestClient {
  const instances = new WeakMap<NuxtApp, RequestInstance>()

  function resolve() {
    const nuxtApp = tryUseNuxtApp()
    if (!nuxtApp)
      throw new Error('请在 Nuxt 应用上下文中调用请求器。异步任务可以先通过 request() 取得实例。')

    let instance = instances.get(nuxtApp)
    if (!instance) {
      instance = createRequest(nuxtApp, defaults, id)
      instances.set(nuxtApp, instance)
    }
    return instance
  }

  const methods: RequestMethods = {
    Get: (url, options) => resolve().Get(url, options),
    Post: (url, data, options) => resolve().Post(url, data, options),
    Put: (url, data, options) => resolve().Put(url, data, options),
    Patch: (url, data, options) => resolve().Patch(url, data, options),
    Delete: (url, data, options) => resolve().Delete(url, data, options),
    Head: (url, options) => resolve().Head(url, options),
    Options: (url, options) => resolve().Options(url, options),
    Request: config => resolve().Request(config),
  }
  return Object.assign(resolve, methods)
}

const defaultClient = createRequestClient({}, import.meta.client
  ? 'nuxt-api'
  : undefined)

function request(): RequestInstance
function request(defaults: RequestDefaults): RequestClient
function request(defaults?: RequestDefaults): RequestClient | RequestInstance
function request(defaults?: RequestDefaults) {
  return defaults
    ? createRequestClient(defaults)
    : defaultClient()
}

const requestClient: typeof request & RequestMethods = Object.assign(request, defaultClient)

export default requestClient
