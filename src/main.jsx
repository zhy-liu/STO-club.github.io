import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Sun, Moon, UserRound, Menu, X, ChevronDown, ArrowUp } from 'lucide-react'
import { Home, About, History, Sections, Roster } from './pages'
import { Account, Admin, Locked, Login } from './account'
import { Table } from './static-play'
import { staticSite, api, Context, useSite, Page } from './common'
import { sections } from './data'
import { Club, Room, Music, PeerRoom } from './rooms'
import { Booking } from './booking'
import { Questionnaire } from './forms'
import { Research } from './research'
import { Duel, Quiz } from './duel'
import '@fontsource/noto-serif-sc/500.css'
import './style.css'
import './club.css'

const navigation = [
  ['', '首页', 'Home'],
  [
    'about',
    '走进乐团',
    'Orchestra',
    [
      ['about', '乐团简介', 'About'],
      ['conductor', '乐团指挥', 'Conductor'],
      ['history', '乐团历史', 'History'],
      ['sections', '乐团与成员', 'Sections & members'],
      ['roster', '全团名册', 'Roster'],
      ...sections.map((s) => [s.id, ...s.name]),
    ],
  ],
  ['music', '音乐室', 'Music room'],
  ['club', '线上俱乐部', 'Online club'],
  ['offline', '线下俱乐部', 'Outings'],
  ['affairs', '团务信息', 'Affairs'],
  ['plaza', '广场', 'Community'],
  ['join', '加入我们', 'Join us'],
]
function Brand() {
  return (
    <a className="brand" href="#/" aria-label="ShanghaiTech Orchestra">
      <img alt="STO" src={import.meta.env.BASE_URL + 'sto.svg'} />
      <span>
        上海科技大学管弦乐团<small>ShanghaiTech Orchestra</small>
      </span>
    </a>
  )
}
function Header({ path, toggleLanguage, theme, toggleTheme }) {
  const { t, open, user } = useSite(),
    [menu, show] = useState(false),
    [drop, set] = useState(null)
  const header = useRef()
  useEffect(() => {
    const outside = (e) => {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !header.current?.contains(e.target))) {
        set(null)
        show(false)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', outside)
    }
  }, [])
  function close() {
    set(null)
    show(false)
  }
  return (
    <header ref={header} className={menu ? 'expanded' : ''}>
      <div
        className="bar"
        onClick={(e) => {
          if (e.target.closest('a')) close()
        }}
      >
        <Brand />
        <nav>
          {navigation.map(([id, zh, en, links]) => (
            <div
              key={id}
              className={
                'navitem ' +
                (id === path ||
                (id === 'plaza' && ['booking', 'research'].includes(path)) ||
                links?.some((l) => l[0] === path) ||
                (id === 'club' && ['room', 'duel', 'quiz', 'table'].includes(path))
                  ? 'active'
                  : '')
              }
              onMouseLeave={() => {
                if (!menu) set(null)
              }}
              onMouseEnter={() => {
                if (!menu) set(id)
              }}
            >
              {links ? (
                <>
                  <button
                    aria-expanded={drop === id}
                    onClick={(e) => set(drop === id && (menu || e.detail === 0) ? null : id)}
                  >
                    {t(zh, en)}
                    <ChevronDown size={13} />
                  </button>
                  {drop === id && (
                    <div className="drop">
                      {links.map((l) => (
                        <a href={'#/' + l[0]} key={l[0]}>
                          {t(l[1], l[2])}
                        </a>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <a href={'#/' + id}>{t(zh, en)}</a>
              )}
            </div>
          ))}
        </nav>
        <div className="tools">
          <button
            className="icon"
            title={theme === 'light' ? t('暗色模式', 'Dark mode') : t('亮色模式', 'Light mode')}
            onClick={toggleTheme}
          >
            {theme === 'light' ? <Moon /> : <Sun />}
          </button>
          <button
            className="language"
            onClick={toggleLanguage}
            aria-label={t('切换英文', 'Switch to Chinese')}
          >
            {t('EN', '中')}
          </button>
          {user ? (
            <a className="login" title={user.name} aria-label={t('个人中心', 'My account')} href="#/account">
              <UserRound />
              {t('个人中心', 'My account')}
            </a>
          ) : (
            <button
              className="login"
              aria-label={t('登录', 'Sign in')}
              onClick={() => {
                close()
                open('login')
              }}
            >
              <UserRound />
              {t('登录', 'Sign in')}
            </button>
          )}
          <button
            className="icon menu"
            aria-label={t('菜单', 'Menu')}
            aria-expanded={menu}
            onClick={() => show(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Footer() {
  const { t } = useSite()
  return (
    <footer>
      <div className="wrap">
        <Brand />
        <div className="footnav">
          <a href="#/history">{t('乐团历史', 'History')}</a>
          <a href="#/roster">{t('全团名册', 'Roster')}</a>
          <a href="#/plaza">{t('广场', 'Community')}</a>
          <a href="#/feedback">{t('意见反馈', 'Feedback')}</a>
          <button
            onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
            className="round"
            aria-label={t('回到顶部', 'Back to top')}
          >
            <ArrowUp />
          </button>
        </div>
      </div>
    </footer>
  )
}
function Route({ path, part }) {
  const { user } = useSite()
  if (!path) return <Home />
  if (['about', 'conductor'].includes(path)) return <About conductor={path === 'conductor'} />
  if (path === 'history') return <History />
  if (path === 'roster') return <Roster part={part} />
  if (path === 'sections' || sections.some((s) => s.id === path))
    return <Sections current={sections.find((s) => s.id === path)} />
  if (['join', 'observe', 'feedback'].includes(path))
    return <Questionnaire kind={path === 'join' ? 'apply' : path} />
  if (path === 'music') return <Music part={part} />
  if (path === 'club') return <Club />
  if (user === undefined) return null
  if (!user) return <Locked />
  if (staticSite && path === 'table') return <Table kind={part} />
  if (!staticSite && path === 'admin' && user.admin) return <Admin />
  if (path === 'booking') return <Booking />
  if (path === 'account') return <Account />
  if (path === 'duel') return <Duel part={part} />
  if (path === 'quiz') return <Quiz />
  if (path === 'room') return staticSite ? <PeerRoom code={part} /> : <Room code={part} />
  if (path === 'plaza' || path === 'research') return <Research part={part} />
  if (path === 'offline') return <Research part={part} offline />
  if (path === 'affairs')
    return <Page title={['团务信息', 'Orchestra affairs']} category="Orchestra Affairs" />
  return <Home />
}
function App() {
  const [hash, route] = useState(location.hash),
    [en, lang] = useState(localStorage.language === 'en'),
    [theme, setTheme] = useState(localStorage.theme || 'light')
  const [user, setUser] = useState(),
    [localMail, mail] = useState(false),
    [modal, open] = useState(null),
    [toast, notify] = useState('')
  const [path, part] = hash.replace(/^#\/?/, '').split('/'),
    t = (zh, enText) => (en ? enText : zh)
  useEffect(() => {
    const change = () => {
      route(location.hash)
      open(null)
    }
    window.addEventListener('hashchange', change)
    api('me')
      .then((r) => {
        setUser(r.user || null)
        mail(r.localMail)
      })
      .catch(() => setUser(null))
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (path === 'history' && part)
      document.getElementById('year' + part)?.scrollIntoView({ block: 'center' })
  }, [hash])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'zh-CN'
    document.documentElement.dataset.theme = theme
    localStorage.theme = theme
    localStorage.language = en ? 'en' : 'zh'
    document.title = t('上海科技大学管弦乐团 · ShanghaiTech Orchestra', 'ShanghaiTech Orchestra · STO')
  }, [en, theme])
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => notify(''), 3600)
      return () => clearTimeout(timer)
    }
  }, [toast])
  return (
    <Context.Provider value={{ en, t, user, setUser, localMail, open, notify }}>
      <Header
        key={hash}
        path={path}
        theme={theme}
        toggleLanguage={() => lang(!en)}
        toggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      />
      <main>
        <Route path={path} part={part} key={hash} />
      </main>
      <Footer />
      {modal && <Login initial={modal} close={() => open(null)} />}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
