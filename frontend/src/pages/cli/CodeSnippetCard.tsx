/** 带一键复制与可选文件下载能力的终端/配置代码块卡片。 */

import { useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'

type Props = {
  label: string
  code: string
  downloadFilename?: string
}

/** 展示命令、JSON 或代码片段，提供剪贴板复制与可选本地导出。 */
export default function CodeSnippetCard({ label, code, downloadFilename }: Props) {
  const [copied, setCopied] = useState(false)

  /** 复制完整代码文本并展示短时反馈。 */
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  /** 将当前配置片段直接导出为本地文件。 */
  function handleDownload() {
    if (!downloadFilename) return
    const blob = new Blob([code.endsWith('\n') ? code : `${code}\n`], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = downloadFilename
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="cli-code-card">
      <div className="cli-code-bar">
        <span>{label}</span>
        <div className="cli-code-bar-actions">
          {downloadFilename ? (
            <button type="button" className="cli-copy-btn" onClick={handleDownload}>
              <Download size={13} aria-hidden />
              <span>导出 {downloadFilename}</span>
            </button>
          ) : null}
          <button type="button" className="cli-copy-btn" onClick={handleCopy}>
            {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
            <span>{copied ? '已复制' : '复制'}</span>
          </button>
        </div>
      </div>
      <pre className="cli-code-pre"><code>{code}</code></pre>
    </div>
  )
}
