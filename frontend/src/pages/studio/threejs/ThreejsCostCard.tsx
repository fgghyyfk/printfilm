/**
 * 渲染导出「预计消耗点数 / 费用明细卡」：延续映创钱包口径展示预计消耗（¥ / 分）、时长 × 单价明细、
 * 已登录时的可用余额，余额不足高亮并给充值入口，未登录给登录入口（保留当前 URL 参数）。
 */
import { Link } from 'react-router-dom'
import { LoaderCircle, Wallet } from 'lucide-react'
import type { ThreejsBgmMode, ThreejsQuoteResponse } from '../../../api/threejs'
import { describeQuote, formatYuan, loginHref } from './threejsMathPreset'

interface Props {
  quote: ThreejsQuoteResponse | null
  loading: boolean
  error: string
  bgmMode: ThreejsBgmMode
  /** 是否已登录（本地有令牌） */
  loggedIn: boolean
}

/** 费用明细卡：加载 / 错误 / 正常三态。 */
export default function ThreejsCostCard({ quote, loading, error, bgmMode, loggedIn }: Props) {
  if (!quote) {
    return (
      <div className="t3-cost-card" aria-live="polite">
        {error
          ? <p className="t3-cost-detail t3-cost-warn">{error}</p>
          : <p className="t3-cost-detail"><LoaderCircle size={13} className="sv-spin" /> 正在计算预计消耗…</p>}
      </div>
    )
  }

  const insufficient = quote.billing_enabled && loggedIn && !quote.sufficient
  return (
    <div className={`t3-cost-card ${insufficient ? 'is-insufficient' : ''}`} aria-live="polite">
      <div className="t3-cost-main">
        <span className="t3-cost-label"><Wallet size={14} /> 预计消耗</span>
        {quote.billing_enabled ? (
          <strong className="t3-cost-amount">
            {formatYuan(quote.estimated_fen)}<small> / {quote.estimated_fen} 分</small>
          </strong>
        ) : (
          <strong className="t3-cost-amount">免费<small> · 本站未开启计费</small></strong>
        )}
        {loading && <LoaderCircle size={13} className="sv-spin" aria-label="报价更新中" />}
      </div>
      <p className="t3-cost-detail">{describeQuote(quote, bgmMode)}</p>

      {quote.billing_enabled && loggedIn && quote.balance_fen !== null && (
        <p className="t3-cost-balance">
          当前可用余额 <b>{formatYuan(quote.balance_fen)}</b>
          {insufficient && (
            <>
              <span className="t3-cost-warn">，余额不足，还差 {formatYuan(quote.estimated_fen - quote.balance_fen)}</span>
              <Link className="t3-cost-link" to="/pricing">立即充值 →</Link>
            </>
          )}
        </p>
      )}
      {!loggedIn && (
        <p className="t3-cost-balance">
          登录后即可生成 MP4 并查看余额
          <a className="t3-cost-link" href={loginHref()}>去登录 →</a>
        </p>
      )}
      {error && <p className="t3-cost-detail t3-cost-warn">报价刷新失败：{error}（以上为上次报价）</p>}
    </div>
  )
}
