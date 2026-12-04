/**
 * 3D 工作台 Copy-on-Write 快照撤销/重做栈（借鉴 Forma tx 快照事务机制）：
 * - 450ms 内连续微调（拖动颜色/偏移滑块、连续打字）自动合并为一次撤销快照
 * - 支持 Cmd/Ctrl+Z 撤销与 Cmd/Ctrl+Shift+Z / Ctrl+Y 重做（输入框内保留浏览器原生文本撤销）
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ThreejsSpec } from '../../../api/threejs'

const MAX_STACK = 30
const COALESCE_MS = 450

function cloneSpec(spec: ThreejsSpec): ThreejsSpec {
  return JSON.parse(JSON.stringify(spec)) as ThreejsSpec
}

interface Options {
  spec: ThreejsSpec | null
  onApplySpec: (next: ThreejsSpec) => void
}

/** 管理 3D 剧本的撤销/重做快照栈。 */
export function useSpecHistory({ spec, onApplySpec }: Options) {
  const [past, setPast] = useState<ThreejsSpec[]>([])
  const [future, setFuture] = useState<ThreejsSpec[]>([])
  const lastPushRef = useRef(0)
  const specRef = useRef<ThreejsSpec | null>(spec)
  specRef.current = spec

  /** 在修改剧本前压入一份不可变快照（短时间连续编辑自动合并）。 */
  const recordSnapshot = useCallback((prevSpec: ThreejsSpec | null, force = false) => {
    if (!prevSpec) return
    const now = Date.now()
    if (!force && now - lastPushRef.current < COALESCE_MS) {
      lastPushRef.current = now
      return
    }
    lastPushRef.current = now
    const snap = cloneSpec(prevSpec)
    setPast((p) => [...p.slice(-(MAX_STACK - 1)), snap])
    setFuture([])
  }, [])

  /** 撤销到上一份快照。 */
  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (!prevPast.length) return prevPast
      const target = prevPast[prevPast.length - 1]
      const current = specRef.current
      if (current) setFuture((f) => [cloneSpec(current), ...f.slice(0, MAX_STACK - 1)])
      onApplySpec(cloneSpec(target))
      lastPushRef.current = 0
      return prevPast.slice(0, -1)
    })
  }, [onApplySpec])

  /** 重做回退前的快照。 */
  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (!prevFuture.length) return prevFuture
      const target = prevFuture[0]
      const current = specRef.current
      if (current) setPast((p) => [...p.slice(-(MAX_STACK - 1)), cloneSpec(current)])
      onApplySpec(cloneSpec(target))
      lastPushRef.current = 0
      return prevFuture.slice(1)
    })
  }, [onApplySpec])

  /** 清空历史栈（载入全新剧本时调用）。 */
  const clearHistory = useCallback(() => {
    setPast([])
    setFuture([])
    lastPushRef.current = 0
  }, [])

  /* 全局快捷键 Cmd/Ctrl+Z 与 Cmd/Ctrl+Shift+Z */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (key === 'z' && !e.shiftKey) {
        if (past.length) {
          e.preventDefault()
          undo()
        }
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        if (future.length) {
          e.preventDefault()
          redo()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [past.length, future.length, undo, redo])

  return {
    recordSnapshot,
    undo,
    redo,
    clearHistory,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    undoCount: past.length,
    redoCount: future.length,
  }
}
