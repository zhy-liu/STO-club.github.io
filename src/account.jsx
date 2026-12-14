import React, { useState, useEffect, useRef } from 'react'
import { X, ArrowRight, UserRound } from 'lucide-react'
import { staticSite, api, errorText, go, useSite, Page, Title, Jump, img } from './common'
import { Expenses, Applications } from './forms'
import { rehearsalPolicy } from './bookings'
import { composers } from './composers'
export function Login({ initial, close }) {
  const { t, localMail, setUser } = useSite(),
    [mode, change] = useState(initial),
    [notice, say] = useState(''),
    [loading, busy] = useState(false)
  const [email, edit] = useState(''),
    register = !staticSite && mode === 'register'
  const dialog = useRef()
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  async function send(action, d) {
    say('')
    busy(true)
    try {
      const result = await api(action, d)
      if (action === 'code')
        say(
          localMail
            ? t('本地测试验证码已写入 .data/outbox.txt', 'Local test code saved in .data/outbox.txt')
            : t('验证码已发送，10 分钟内有效', 'Check your inbox. Code valid for 10 minutes.'),
        )
      if (action === 'register') {
        change('login')
        say(t('申请已提交，通过管理员审核后即可登录。', 'Application sent. Sign in after approval.'))
      }
      if (action === 'login') {
        setUser(result.user)
        close()
      }
    } catch (e) {
      say(errorText(t, e))
    } finally {
      busy(false)
    }
  }
  return (
    <dialog
      ref={dialog}
      className="modal"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div>
        <button className="icon close" onClick={close} aria-label={t('关闭', 'Close')}>
          <X />
        </button>
        <span className="eyebrow">STO Members</span>
        <h2>{register ? t('注册团员账号', 'Apply for membership') : t('团员登录', 'Member sign in')}</h2>
        {staticSite && (
          <p className="demoNote">
            {t(
              '此处仅供测试。请使用乐团提供的测试账号，勿输入个人密码。',
              'Use only the orchestra’s demo credentials. Do not enter a personal password.',
            )}
          </p>
        )}
        <form
          method="dialog"
          key={mode}
          onSubmit={(e) => {
            e.preventDefault()
            send(mode, Object.fromEntries(new FormData(e.target)))
          }}
        >
          <label>
            {register || staticSite ? t('用户名', 'Username') : t('用户名或邮箱', 'Username or email')}
            <input name="name" autoComplete={staticSite ? 'off' : 'username'} required />
          </label>
          {register && (
            <>
              <label>
                {t('学校邮箱', 'University email')}
                <input
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => edit(e.target.value)}
                  placeholder="name@shanghaitech.edu.cn"
                />
              </label>
              <label>
                {t('邮箱验证码', 'Email code')}
                <span className="inline">
                  <input
                    name="code"
                    inputMode="numeric"
                    maxLength="6"
                    autoComplete="one-time-code"
                    required
                  />
                  <button
                    type="button"
                    disabled={loading}
                    className="btn slim"
                    onClick={() => send('code', { email })}
                  >
                    {t('获取验证码', 'Send code')}
                  </button>
                </span>
              </label>
            </>
          )}
          <label>
            {t('密码', 'Password')}
            <input
              type="password"
              name="password"
              required
              minLength={register ? 8 : 1}
              maxLength={128}
              placeholder={register ? t('至少 8 位', 'At least 8 characters') : ''}
              autoComplete={staticSite ? 'off' : register ? 'new-password' : 'current-password'}
            />
          </label>
          {notice && <p role="status">{notice}</p>}
          <button className="btn" disabled={loading}>
            {register ? t('提交审核', 'Apply') : t('登录', 'Sign in')}
            <ArrowRight />
          </button>
        </form>
        {!staticSite && (
          <button
            className="textlink"
            onClick={() => {
              change(register ? 'login' : 'register')
              say('')
            }}
          >
            {register
              ? t('已有账号，返回登录', 'Already a member? Sign in')
              : t('没有账号？申请注册', 'Create an account')}
          </button>
        )}
      </div>
    </dialog>
  )
}
export function Locked() {
  const { t, open } = useSite()
  return (
    <Page title={['团员专区', 'Members only']} category="STO Members">
      <div className="empty">
        <UserRound />
        <h3>
          {staticSite
            ? t('请使用乐团测试账号登录', 'Sign in with the orchestra demo account')
            : t('请登录已通过审核的团员账号', 'Sign in with an approved account')}
        </h3>
        <div className="actions">
          <button className="btn" onClick={() => open('login')}>
            {t('登录', 'Sign in')}
          </button>
          {!staticSite && (
            <button className="btn outline" onClick={() => open('register')}>
              {t('申请注册', 'Register')}
            </button>
          )}
        </div>
      </div>
    </Page>
  )
}
export function Account() {
  const { user, t, setUser, notify } = useSite(),
    composer = composers[user.composer]
  async function submit(event) {
    event.preventDefault()
    const form = event.target
    try {
      await api('password', Object.fromEntries(new FormData(form)))
      form.reset()
      notify(t('密码已更新', 'Password updated'))
    } catch (e) {
      notify(errorText(t, e))
    }
  }
  return (
    <Page
      title={['个人中心', 'My account']}
      category="STO Members"
      extra={
        <div className="accountName">
          <UserRound size={18} />
          {user.name}
        </div>
      }
    >
      <div className="split profile">
        <article>
          <Title category="My Composer" title={['我的作曲家象征', 'My composer']} />
          {composer && (
            <div className="person">
              <img src={img('composers/' + composer.id)} alt="" />
              <h3>{t(composer.name, composer.en)}</h3>
            </div>
          )}
          <p>
            <Jump to="duel">{t('古典音乐二选一', 'Composer showdown')}</Jump>
          </p>
          {user.admin === 1 && (
            <p>
              <Jump to="admin">{t('用户管理与注册审核', 'Manage members')}</Jump>
            </p>
          )}
          <p>
            <Jump to="booking">{t('排练室预约', 'Book rehearsal room')}</Jump>
            <small className="bookingNote">{t(...rehearsalPolicy)}</small>
          </p>
          <p>
            <button
              className="textlink"
              onClick={() => document.getElementById('expenses')?.scrollIntoView({ block: 'start' })}
            >
              {t('报销申请（测试）', 'Reimbursement (test)')}
            </button>
          </p>
          <button
            className="btn outline"
            onClick={async () => {
              await api('logout')
              setUser(null)
              go('')
            }}
          >
            {t('退出登录', 'Sign out')}
          </button>
        </article>
        {staticSite ? (
          <article>
            <Title category="STO Members" title={['测试账号', 'Demo account']} />
            <p>
              {t(
                '此账号仅用于体验团员页面。登录状态保留在当前标签页，作曲家象征保存在这台设备上。',
                'This account previews member pages. Sign-in lasts for this tab. Your composer is saved on this device.',
              )}
            </p>
            <p>
              <Jump to="club">{t('线上俱乐部', 'Online club')}</Jump>
            </p>
            <p>
              <Jump to="offline">{t('线下俱乐部', 'Outings')}</Jump>
            </p>
            <p>
              <Jump to="plaza">{t('广场', 'Community')}</Jump>
            </p>
          </article>
        ) : (
          <form onSubmit={submit}>
            <h3>{t('修改密码', 'Change password')}</h3>
            <label>
              {t('原密码', 'Current password')}
              <input type="password" name="old" autoComplete="current-password" required />
            </label>
            <label>
              {t('新密码（至少 8 位）', 'New password (8+ characters)')}
              <input type="password" name="password" autoComplete="new-password" required minLength="8" />
            </label>
            <button className="btn">{t('保存', 'Save')}</button>
          </form>
        )}
      </div>
      <Expenses key={user.name} />
    </Page>
  )
}
export function Admin() {
  const { t, notify } = useSite(),
    [list, set] = useState([]),
    [csv, edit] = useState(''),
    [saving, busy] = useState(false)
  async function request(action = 'users', d) {
    busy(true)
    try {
      set((await api(action, d)).users)
      if (action === 'add') {
        edit('')
        notify(t('账号已添加', 'Accounts added'))
      }
    } catch (e) {
      notify(errorText(t, e))
    } finally {
      busy(false)
    }
  }
  useEffect(() => {
    request()
  }, [])
  const states = {
    pending: t('待审核', 'Pending'),
    active: t('已启用', 'Active'),
    disabled: t('已停用', 'Disabled'),
    rejected: t('已拒绝', 'Declined'),
  }
  return (
    <Page title={['用户管理', 'Members']} category="Administration">
      <div className="spread">
        <h3>
          {t('团员账号', 'Accounts')} · {list.length}
        </h3>
        <button className="textlink" onClick={() => request()}>
          {t('刷新', 'Refresh')}
        </button>
      </div>
      {list.map((u) => (
        <div key={u.id} className="memberRow">
          <b>{u.name}</b>
          <span>{u.email || '—'}</span>
          <small>{u.admin ? t('管理员', 'Administrator') : states[u.status]}</small>
          <div className="actions">
            {!u.admin &&
              (u.status === 'active'
                ? ['disabled']
                : u.status === 'pending'
                  ? ['active', 'rejected']
                  : ['active']
              ).map((status) => (
                <button
                  key={status}
                  className={'btn slim ' + (status === 'active' ? '' : 'outline')}
                  disabled={saving}
                  onClick={() => request('review', { id: u.id, status })}
                >
                  {status === 'active'
                    ? u.status === 'pending'
                      ? t('通过', 'Approve')
                      : t('启用', 'Enable')
                    : status === 'disabled'
                      ? t('停用', 'Disable')
                      : t('拒绝', 'Reject')}
                </button>
              ))}
          </div>
        </div>
      ))}
      <form
        className="add"
        onSubmit={(e) => {
          e.preventDefault()
          request('add', {
            list: csv
              .trim()
              .split(/\n/)
              .map((line) => {
                const [name, ...password] = line.trim().split(/[,，\t]/)
                return { name: name.trim(), password: password.join(',').trim() }
              }),
          })
        }}
      >
        <h3>{t('添加团员', 'Add members')}</h3>
        <label>
          {t(
            '一行一个账号，格式为「用户名,初始密码」。至少 8 位密码，添加后立即生效。',
            'One username,password pair per line. At least 8 characters per password. Accounts activate immediately.',
          )}
          <textarea rows={4} value={csv} onChange={(e) => edit(e.target.value)} required />
        </label>
        <button className="btn" disabled={saving}>
          {t('添加账号', 'Add accounts')}
        </button>
      </form>
      <Applications />
    </Page>
  )
}
