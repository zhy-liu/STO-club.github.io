import { pagesDemo } from './pages-demo'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { ArrowUpRight, ChevronRight, Copy, Check } from 'lucide-react'
export const Context = createContext(null)
export const useSite = () => useContext(Context)
export const go = (path) => {
  location.hash = '/' + path
}
export const staticSite = import.meta.env.MODE === 'pages'
export const img = (key) => import.meta.env.BASE_URL + 'assets/' + key + '.webp'
export const avatar = (face) =>
  typeof face === 'number' ? img('avatars/' + face) : import.meta.env.BASE_URL + 'assets/avatars/' + face
export const pad = (n) => String(n).padStart(2, '0')
export async function api(path, data = {}) {
  if (staticSite) return pagesDemo(path, data)
  const res = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error)
  return result
}
export function External({ href, children, className = 'textlink' }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight size={16} />
    </a>
  )
}
export function Title({ title, category, children }) {
  const { t } = useSite()
  return (
    <div className="heading">
      <div>
        {category && <span className="eyebrow">{category}</span>}
        <h2>{t(...title)}</h2>
      </div>
      {children}
    </div>
  )
}
export function Page({ title, category, photo = '7095718', children, extra }) {
  const { t } = useSite()
  return (
    <>
      <div className="banner" style={{ '--image': `url("${new URL(img(photo), document.baseURI).href}")` }}>
        <div className="wrap">
          <span className="eyebrow">{category || title[1]}</span>
          <h1>{t(...title)}</h1>
          {extra}
        </div>
      </div>
      <div className="wrap page">{children}</div>
    </>
  )
}
export function CopyLink({ value = location.href }) {
  const { t } = useSite(),
    [done, set] = useState(false),
    [manual, show] = useState(false)
  useEffect(() => {
    if (done) {
      const timeout = setTimeout(() => set(false), 2400)
      return () => clearTimeout(timeout)
    }
  }, [done])
  return (
    <>
      <button
        className="btn slim"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set(true)
          } catch {
            show(true)
          }
        }}
      >
        {done ? <Check /> : <Copy />}
        {done ? t('链接已复制', 'Link copied') : t('复制邀请链接', 'Copy invitation')}
      </button>
      {manual && (
        <input
          aria-label={t('邀请链接', 'Invite link')}
          readOnly
          onFocus={(e) => e.target.select()}
          value={value}
        />
      )}
    </>
  )
}
export function Jump({ to, children }) {
  return (
    <a className="textlink" href={'#/' + to}>
      {children}
      <ChevronRight size={16} />
    </a>
  )
}
export const errors = {
  slot: ['请选择未来的时段，结束时间须晚于开始时间', 'Choose a future time with the end after the start.'],
  conflict: [
    '时段与已有预约重叠，请选择其他时段',
    'This slot overlaps another booking. Choose another time.',
  ],
  cards: ['牌型无效或未超过上一手', 'Invalid hand or too low'],
  domain: ['请使用 @shanghaitech.edu.cn 邮箱', 'Use an @shanghaitech.edu.cn address'],
  password: ['密码需为 8 至 128 位', 'Use 8 to 128 characters'],
  name: ['用户名需为 2 至 30 位文字、数字或 . _ -', 'Use 2 to 30 letters, numbers or . _ -'],
  exists: ['用户名或邮箱已被使用', 'Name or email already in use'],
  login: ['账号或密码错误', 'Incorrect account or password'],
  pending: ['申请待管理员审核', 'Awaiting administrator approval'],
  rejected: ['注册申请未通过', 'Application declined'],
  disabled: ['账号已停用', 'Account disabled'],
  code: ['验证码错误或已失效', 'Code invalid or expired'],
  rate: ['操作频繁，请稍后再试', 'Please try again in a minute'],
  auth: ['请重新登录', 'Please sign in again'],
  mail: ['尚未配置邮件服务', 'Mail service unavailable'],
  busy: ['本局已开始，请在下一局加入', 'Round in progress. Join after this hand.'],
  full: ['房间已满', 'Room full'],
  connection: [
    '联机失败，请检查网络或换一个网络重试。',
    'Could not connect. Check your network or try another connection.',
  ],
  ended: ['房主已离开或连接已断开。', 'The host left or the connection was lost.'],
  gone: ['房间不存在或已关闭', 'Room not found or expired'],
  invalidAction: ['当前无法操作，请查看轮次', 'Check whose turn it is.'],
  invalid: ['操作未完成，请检查输入或网络', 'Check the input and your connection.'],
}
export const errorText = (t, e) => t(...(errors[e.message] || errors.invalid))
