import { ref, onBeforeUnmount } from 'vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'

/**
 * SSE 流式请求 composable
 * 收拢 AbortController 生命周期管理，解决流式响应串流与连接泄露问题
 */
export function useSSEStream() {
  let abortController = null
  const isStreaming = ref(false)

  /** 中止当前进行中的流式请求 */
  const abort = () => {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
    isStreaming.value = false
  }

  /**
   * 发起 SSE 流式请求
   * @param {string} url - 请求地址
   * @param {object} options
   * @param {object} options.body - 请求体
   * @param {object} options.headers - 自定义请求头
   * @param {(chunk: string) => void} options.onChunk - 收到流式数据块时的回调
   * @param {() => void} options.onDone - 流式响应结束回调
   * @param {(error: any) => void} options.onError - 错误回调
   */
  const startStream = ({ url, body = {}, headers = {}, onChunk, onDone, onError }) => {
    // 发起新请求前，先中止上一次未完成的流
    abort()

    abortController = new AbortController()
    isStreaming.value = true

    fetchEventSource(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Token': localStorage.getItem('token'),
        'Accept': 'text/event-stream',
        ...headers,
      },
      body: JSON.stringify(body),
      signal: abortController.signal,
      onopen(res) {
        const contentType = res.headers.get('Content-Type')
        if (contentType && !contentType.includes('text/event-stream')) {
          const err = new Error(`意外的响应类型: ${contentType}`)
          onError?.(err)
          abort()
          throw err
        }
      },
      onmessage(event) {
        const raw = event.data?.trim()
        if (!raw) return

        // 服务端发送 done 事件标识流结束
        if (event.event === 'done') {
          onDone?.()
          abort()
          return
        }

        try {
          const payload = JSON.parse(raw)
          const ok = String(payload.code) === '200'
          if (ok && payload.data?.content) {
            onChunk?.(payload.data.content)
          } else if (!ok) {
            onError?.(payload.message || 'AI 回复错误')
            abort()
          }
        } catch {
          // 非 JSON 数据，直接作为文本块传递
          onChunk?.(raw)
        }
      },
      onerror(error) {
        onError?.(error)
        abort()
        throw error
      },
      onclose() {
        onDone?.()
        abort()
      },
    })
  }

  // 组件卸载时自动清理，防止连接泄露
  onBeforeUnmount(() => {
    abort()
  })

  return {
    isStreaming,
    startStream,
    abort,
  }
}
