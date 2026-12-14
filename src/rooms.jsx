import React, { useState, useRef, useEffect } from 'react'
import {
  Music2,
  Dices,
  Club as ClubIcon,
  Gamepad2,
  Headphones,
  ArrowRight,
  Send,
  LogOut,
  CircleDot,
  Shuffle,
  Play,
  Pause,
  Users,
  Utensils,
  ChevronRight,
} from 'lucide-react'
import { staticSite, api, go, useSite, Page, Title, CopyLink, errorText, External, img, pad } from './common'
import { hostRoom, takeHost, connectRoom } from './peer-room'
import { composers } from './composers'
import { tracks } from './data'
import { Poker, Pool, Truth, Texas, Landlord } from './games'
import { LeaderboardButton } from './leaderboard'
import { gameTitles } from './leaderboards'
import { Dinner } from './dinner'

const activities = {
  pool: [
    CircleDot,
    ...gameTitles.pool,
    '单人练习或两人对局，瞄准、蓄力、击球。',
    'Aim and shoot in solo practice or play a friend.',
  ],
  poker: [
    ClubIcon,
    ...gameTitles.poker,
    '2 至 6 人五张换牌，换牌后一起亮牌比大小。',
    'Five-card draw for 2–6 players. One draw, then showdown.',
  ],
  texas: [
    ClubIcon,
    ...gameTitles.texas,
    '2 至 6 人，虚拟筹码，翻牌、转牌与河牌。',
    '2–6 players. Play chips, four betting rounds.',
  ],
  landlord: [
    Gamepad2,
    ...gameTitles.landlord,
    '三人叫分，地主与农民对决。',
    'Three players. One landlord against two farmers.',
  ],
  truth: [
    Dices,
    ...gameTitles.truth,
    '每人轮流抽一道题，可以随时跳过。',
    'Take turns drawing prompts. Skip any you like.',
  ],
  dinner: [
    Utensils,
    ...gameTitles.dinner,
    '发起饭搭子投票，添加菜名或餐厅，一起决定排练后去哪吃。',
    'Start a dinner poll. Suggest a dish or restaurant and vote together after rehearsal.',
  ],
  duel: [
    Shuffle,
    ...gameTitles.duel,
    '从 32 位作曲家中，选出你的作曲家象征。',
    'Pick your musical alter ego from 32 composers.',
  ],
  quiz: [
    Music2,
    ...gameTitles.quiz,
    '20 道题，探索你的音乐性格。',
    'Discover your musical personality in 20 questions.',
  ],
  music: [
    Headphones,
    '线上音乐室',
    'Music room',
    '与团员同步聆听本学期排练曲目。',
    'Listen to the semester’s repertoire together.',
  ],
}
function useCreate() {
  const { user, open, t, notify } = useSite()
  const [busy, set] = useState(false),
    request = useRef(null)
  useEffect(() => {
    if (user && request.current) {
      const args = request.current
      request.current = null
      create(...args)
    }
  }, [user])
  const create = async (kind, track = 0, movement = 0) => {
    if (!user) {
      request.current = [kind, track, movement]
      return open('login')
    }
    if (['quiz', 'duel'].includes(kind)) return go(kind)
    if (staticSite)
      return ['music', 'dinner'].includes(kind) ? hostRoom(kind, track, movement) : go('table/' + kind)
    set(true)
    try {
      const r = await api('create', { kind, track, movement })
      go('room/' + r.id)
    } catch (e) {
      notify(errorText(t, e))
    } finally {
      set(false)
    }
  }
  return [create, busy]
}
function Join() {
  const { t } = useSite(),
    [code, set] = useState('')
  return (
    <form
      className="inline join"
      onSubmit={(e) => {
        e.preventDefault()
        go('room/' + code.trim().toUpperCase())
      }}
    >
      <input
        required
        placeholder={t('输入房间号', 'Room ID')}
        value={code}
        aria-label={t('输入房间号', 'Room ID')}
        pattern={staticSite ? '[A-Fa-f0-9]{16}' : '[A-Fa-f0-9]{10}'}
        onChange={(e) => set(e.target.value.trim().split('/').pop().replace(/\s+/g, ''))}
      />
      <button className="btn slim outline">{t('加入房间', 'Join')}</button>
    </form>
  )
}
export function Club() {
  const { t } = useSite(),
    [create, busy] = useCreate()
  return (
    <Page title={['线上俱乐部', 'Orchestra club']} photo="7095719" category="STO Club">
      <div className="spread clubTitle">
        <h2>{t('团员活动', 'Activities')}</h2>
        <Join />
      </div>
      <div className="activityGrid">
        {Object.entries(activities).map(([id, [Icon, zh, en, info, detail]], i) => (
          <div key={id} className="activityCard">
            <button
              className="activityMain"
              disabled={busy}
              onClick={() => (id === 'music' ? go('music') : create(id))}
            >
              <div className="spread">
                <Icon />
              </div>
              <h3>{t(zh, en)}</h3>
              <p>
                {staticSite && id === 'music'
                  ? t(
                      '独自聆听，或邀请朋友同步播放排练曲目。',
                      'Listen solo or invite friends to sync the rehearsal playlist.',
                    )
                  : t(info, detail)}
              </p>
              <span className="textlink">
                {id === 'dinner'
                  ? t('发起投票', 'Start poll')
                  : i < 5
                    ? staticSite
                      ? t('联机或同屏', 'Online or local')
                      : t('创建房间', 'Create room')
                    : id === 'music'
                      ? t('进入音乐室', 'Music room')
                      : t('开始游戏', 'Play')}
                <ArrowRight />
              </span>
            </button>
            <LeaderboardButton kind={id} />
          </div>
        ))}
      </div>
    </Page>
  )
}

const time = (s) => Math.floor(s / 60) + ':' + pad(Math.floor(s % 60))
let youtube
function loadYT() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!youtube)
    youtube = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      window.onYouTubeIframeAPIReady = () => resolve(window.YT)
      script.onerror = reject
      document.head.append(script)
      setTimeout(reject, 14000)
    }).catch((e) => {
      youtube = null
      throw e
    })
  return youtube
}
function Player({ game: g, play, clock }) {
  const { t } = useSite(),
    audio = useRef(),
    holder = useRef(),
    video = useRef()
  const [enabled, enable] = useState(false),
    [failed, fail] = useState(false),
    [ready, setReady] = useState(0)
  const [elapsed, show] = useState(0),
    [duration, length] = useState(0)
  const track = tracks[g.track],
    url = track.urls?.[g.movement]
  const pos = () => g.position + (g.playing ? Math.max(0, (Date.now() + clock - g.at) / 1000) : 0)
  const update = (playing, position) => play({ track: g.track, movement: g.movement, position, playing })
  useEffect(() => {
    let alive = true
    if (!url && enabled) {
      const node = document.createElement('div')
      holder.current.replaceChildren(node)
      loadYT()
        .then((YT) => {
          if (!alive) return
          video.current = new YT.Player(node, {
            width: '100%',
            height: 240,
            videoId: track.video,
            playerVars: { playsinline: 1, controls: 0, origin: location.origin },
            events: {
              onReady: () => {
                if (alive) setReady((n) => n + 1)
              },
              onError: () => fail(true),
              onAutoplayBlocked: () => enable(false),
              onStateChange: (e) => {
                if (alive && e.data === 0) update(false, 0)
              },
            },
          })
        })
        .catch(() => {
          if (alive) fail(true)
        })
    }
    return () => {
      alive = false
      video.current?.destroy?.()
      video.current = null
    }
  }, [enabled, url])
  useEffect(() => {
    let active = true
    function sync() {
      const a = audio.current,
        v = video.current
      const target = pos()
      if (!enabled || failed || (!a && !v?.getCurrentTime)) {
        show(target)
        return
      }
      const now = a ? a.currentTime : v.getCurrentTime()
      const duration = a ? a.duration : v.getDuration()
      if (Number.isFinite(duration) && duration > 0) {
        length(duration)
        if (g.playing && target >= duration + 0.5) {
          update(false, 0)
          return
        }
        if (Math.abs(now - target) > (g.playing ? 1.25 : 0.35)) {
          if (a) a.currentTime = Math.min(target, duration)
          else v.seekTo(target, true)
        }
      }
      if (a) {
        if (g.playing && a.paused)
          a.play().catch((e) => {
            if (active && e.name !== 'AbortError') e.name === 'NotAllowedError' ? enable(false) : fail(true)
          })
        if (!g.playing && !a.paused) a.pause()
      } else if (g.playing && [2, -1, 5].includes(v.getPlayerState())) v.playVideo()
      else if (!g.playing && v.getPlayerState() === 1) v.pauseVideo()
      show(now || target)
    }
    sync()
    const timer = setInterval(sync, 650)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [g.at, enabled, ready, failed, clock])
  function press() {
    if (failed) {
      fail(false)
      enable(false)
      return
    }
    if (!enabled) {
      enable(true)
      if (!g.playing) update(true, g.position)
      return
    }
    update(!g.playing, g.playing ? pos() : g.position)
  }
  return (
    <div className="player">
      {url ? (
        <audio
          ref={audio}
          preload="none"
          src={url}
          onError={() => fail(true)}
          onEnded={() => update(false, 0)}
        />
      ) : (
        <div className="video" ref={holder} />
      )}
      <div className="inline">
        <button className="btn slim" onClick={press}>
          {enabled && g.playing && !failed ? <Pause /> : <Play />}
          {failed
            ? t('重试', 'Retry')
            : !enabled && g.playing
              ? t('加入同步', 'Listen along')
              : g.playing
                ? t('暂停', 'Pause')
                : t('播放', 'Play')}
        </button>
        <small>{time(elapsed)}</small>
        <input
          aria-label={t('播放进度', 'Seek')}
          type="range"
          min="0"
          max={duration || 1}
          disabled={!duration || !enabled}
          value={Math.min(duration, elapsed)}
          step=".1"
          onChange={(e) => update(g.playing, Number(e.target.value))}
        />
        <small>{time(duration)}</small>
      </div>
      {failed && (
        <p role="alert">
          {t(
            '当前网络无法播放此来源，可使用下方版本链接或切换曲目。',
            'This stream is unavailable. Try a version below or choose another piece.',
          )}
        </p>
      )}
      {!failed && (
        <small>
          {t(
            '每人首次需点播放或加入同步。切歌、暂停和拖动进度对全房间生效。',
            'Click play to enable sound. Track, pause and seek are shared with everyone.',
          )}
        </small>
      )}
    </div>
  )
}
function Library({ room, play, part, clock }) {
  const { t, user, open } = useSite(),
    [create, busy] = useCreate()
  const g = room?.game,
    i = g?.track ?? (/^[0-4]$/.test(part) ? Number(part) : 0),
    track = tracks[i]
  const [movement, choose] = useState(0)
  const m = g?.movement ?? movement
  function change(index, movement = 0) {
    if (room) play({ track: index, movement, position: 0, playing: false })
    else {
      choose(movement)
      if (index !== i) go('music/' + index)
    }
  }
  return (
    <div className="library">
      <section>
        <div className="current">
          <img alt="" src={img('cover' + i)} />
          <div>
            <span className="eyebrow">{t(...track.composer)}</span>
            <h2>{t(...track.name)}</h2>
            <p>{t(...track.info)}</p>
          </div>
        </div>
        <p className="artist">
          {t(...track.artist)} ·{' '}
          {track.preview
            ? t('Apple Music 试听', 'Apple Music preview')
            : i === 0
              ? 'IMSLP · CC BY-SA 3.0'
              : 'YouTube'}
        </p>
        {i === 0 && (
          <div className="tabs movements">
            {['I', 'II', 'III', 'IV'].map((v, k) => (
              <button key={v} className={m === k ? 'active' : ''} onClick={() => change(0, k)}>
                {t('第 ' + v + ' 乐章', 'Movement ' + v)}
              </button>
            ))}
          </div>
        )}
        {staticSite && !room ? (
          <>
            <div className="actions">
              <button className="btn" onClick={() => create('music', i, m)}>
                <Headphones />
                {t('创建共听房间', 'Listen together')}
              </button>
              <small>
                {t(
                  '与朋友同步播放，房主需保持页面打开。',
                  'Sync with friends. The host must keep this tab open.',
                )}
              </small>
            </div>
            {track.urls ? (
              <audio key={i + '-' + m} controls preload="none" src={track.urls[m]} />
            ) : (
              <External href={'https://www.youtube.com/watch?v=' + track.video}>
                {t('聆听演出', 'Listen on YouTube')}
              </External>
            )}
          </>
        ) : room ? (
          <Player key={i + '-' + m} game={g} play={play} clock={clock} />
        ) : (
          <div className="actions">
            <button disabled={busy} className="btn" onClick={() => create('music', i, m)}>
              <Headphones />
              {t('创建共听房间', 'Listen together')}
            </button>
            {user ? (
              <External href={track.urls?.[m] || 'https://www.youtube.com/watch?v=' + track.video}>
                {t('单独聆听', 'Solo listening')}
              </External>
            ) : (
              <button className="textlink" onClick={() => open('login')}>
                {t('登录后聆听', 'Sign in to listen')}
              </button>
            )}
          </div>
        )}
        <div className="versions">
          <b>{t('经典版本与演出参考', 'Recordings & performances')}</b>
          {track.link && (
            <External href={track.link}>
              {i === 0 ? 'IMSLP' : 'Apple Music'} · {t(...track.artist)}
            </External>
          )}
          <External href={'https://www.youtube.com/watch?v=' + track.video}>
            YouTube ·{' '}
            {t(
              ...[
                ['法兰克福广播交响乐团', 'Frankfurt Radio Symphony'],
                ['梅塔与柏林爱乐乐团', 'Mehta / Berlin Philharmonic'],
                track.artist,
                ['帕帕诺与伦敦交响乐团', 'Pappano / London Symphony Orchestra'],
                ['纽约古典乐团 · 大提琴与弦乐队', 'NYCP · cello and strings'],
              ][i],
            )}
          </External>
          <External href={'https://www.bilibili.com/video/' + track.bili + '/'}>
            Bilibili ·{' '}
            {t(
              ...[
                ['卡拉扬与柏林爱乐乐团', 'Karajan / Berlin Philharmonic'],
                ['捷克爱乐乐团 · 全集', 'Czech Philharmonic · complete set'],
                ['厦门一中 · 节选', 'Xiamen No. 1 High School · excerpt'],
                ['中国国家交响乐团', 'China National Symphony Orchestra'],
                track.info,
              ][i],
            )}
          </External>
          <small>
            {t('跳转至外部平台后，播放进度独立。', 'External links open outside the shared player.')}
          </small>
        </div>
      </section>
      <section>
        <h3>{t('本学期排练曲目', 'Rehearsal playlist')}</h3>
        {tracks.map((tr, k) => (
          <button key={k} className={'track ' + (i === k ? 'selected' : '')} onClick={() => change(k)}>
            <small>{pad(k + 1)}</small>
            <img src={img('cover' + k)} alt="" />
            <div>
              <b>{t(...tr.name)}</b>
              <small>{t(...tr.composer)}</small>
            </div>
            {i === k ? <Music2 /> : <ChevronRight />}
          </button>
        ))}
      </section>
    </div>
  )
}
export function Music({ part }) {
  return (
    <Page category="Listening Room" title={['线上音乐室', 'Music room']} photo="4425015">
      <Library part={part} />
      <div className="subnav">
        <Join />
      </div>
    </Page>
  )
}
function Sidebar({ room, post }) {
  const { t } = useSite(),
    [msg, set] = useState(''),
    log = useRef()
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [room.chat.at(-1)?.text])
  return (
    <aside>
      <b className="inline">
        <Users size={17} />
        {t('房间成员', 'Members')} · {room.people.length}
      </b>
      {room.people.map((p) => {
        const c = composers[p.composer]
        return (
          <div className="playerName" key={p.id}>
            {p.name}
            {c && <small> ♫ {t(c.name, c.en)}</small>}
          </div>
        )
      })}
      <div className="chat" ref={log} aria-live="polite">
        {room.chat.map((msg, i) => (
          <p key={i}>
            <b>{msg.name}</b>　{msg.text}
          </p>
        ))}
      </div>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault()
          if (msg.trim()) post('chat', { text: msg })
          set('')
        }}
      >
        <input
          value={msg}
          onChange={(e) => set(e.target.value)}
          placeholder={t('说点什么…', 'Message…')}
          maxLength="240"
        />
        <button aria-label={t('发送', 'Send')}>
          <Send size={20} />
        </button>
      </form>
    </aside>
  )
}
export function Room({ code }) {
  const { t, user, notify, setUser } = useSite(),
    [room, set] = useState(),
    [failure, err] = useState(''),
    seq = useRef(0),
    clock = useRef(0)
  async function post(route, data = {}) {
    const id = ++seq.current,
      when = Date.now()
    try {
      const result = await api(route, { ...data, id: code })
      if (route === 'leave') {
        go(room.kind === 'music' ? 'music' : 'club')
        return
      }
      if (id !== seq.current) return
      if (route === 'join') clock.current = result.now - (when + Date.now()) / 2
      set(result)
      err('')
    } catch (e) {
      if (e.message === 'auth') setUser(null)
      else if (route === 'join' || e.message === 'gone') err(e.message)
      else notify(errorText(t, e))
    }
  }
  useEffect(() => {
    post('join')
  }, [code])
  const polling = !!room && !failure
  useEffect(() => {
    if (!polling) return
    let stopped = false,
      timer
    async function poll() {
      await post('room')
      if (!stopped) timer = setTimeout(poll, 1000)
    }
    timer = setTimeout(poll, 1000)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [polling])
  if (!room || failure)
    return (
      <Page title={['线上房间', 'Club room']}>
        <div className="empty">
          <h3>{failure ? errorText(t, { message: failure }) : t('正在加入…', 'Joining…')}</h3>
          {failure && (
            <button
              className="btn"
              onClick={() => {
                err('')
                post('join')
              }}
            >
              {t('重新加入', 'Try again')}
            </button>
          )}
          <a className="textlink" href="#/club">
            {t('返回俱乐部', 'Club')}
          </a>
        </div>
      </Page>
    )
  return <RoomView room={room} uid={user.id} clock={clock.current} post={post} />
}

export function PeerRoom({ code }) {
  const { t, notify } = useSite()
  const [setup] = useState(() => takeHost(code))
  const [attempt, retry] = useState(setup ? 1 : 0)
  const [failure, fail] = useState('')
  const [snapshot, show] = useState(null)
  const link = useRef()
  useEffect(() => {
    if (!attempt) return
    const session = connectRoom({
      code,
      setup,
      onState: (state, clock) => show({ state, clock }),
      onError: fail,
      onNotice: (message) => notify(errorText(t, { message })),
    })
    link.current = session
    function leavePage() {
      session.close()
      fail('ended')
    }
    window.addEventListener('pagehide', leavePage)
    return () => {
      window.removeEventListener('pagehide', leavePage)
      session.close()
    }
  }, [attempt, code, setup])
  if (!snapshot || failure)
    return (
      <Page title={['线上房间', 'Online room']} category="STO Club">
        <div className="empty peerConnect">
          <h3>
            {failure
              ? errorText(t, { message: failure })
              : !attempt
                ? t('邀请你加入房间', 'You are invited') + ' · ' + code
                : setup
                  ? t('正在创建房间…', 'Creating room…')
                  : t('正在连接房主…', 'Connecting to host…')}
          </h3>
          {!attempt && (
            <p>
              {t(
                '房间通过 PeerJS 和 WebRTC 连接。对方可能看到你的网络地址，请只加入信任的邀请。',
                'Rooms use PeerJS and WebRTC. Your peer may see your IP address. Only accept trusted invitations.',
              )}
            </p>
          )}
          {(!attempt || failure) && (
            <button
              className="btn"
              onClick={() => {
                fail('')
                show(null)
                retry((n) => n + 1)
              }}
            >
              {attempt ? t('重试', 'Retry') : t('加入房间', 'Join room')}
            </button>
          )}
          <a href="#/club" className="textlink">
            {t('返回俱乐部', 'Back to club')}
          </a>
        </div>
      </Page>
    )
  const { state, clock } = snapshot
  const name = (id) => t('玩家 ', 'Player ') + id
  const room = {
    ...state,
    people: state.people.map((p) => ({ id: p.id, name: name(p.id) })),
    chat: state.chat.map((m) => ({ name: name(m.id), text: m.text })),
  }
  function post(route, data) {
    if (route === 'leave') {
      link.current.close()
      go(room.kind === 'music' ? 'music' : 'club')
    } else link.current.send(route, data)
  }
  return <RoomView room={room} uid={state.uid} clock={clock} post={post} />
}

function RoomView({ room, uid, clock, post }) {
  const { t } = useSite()
  const [Icon, zh, en] = activities[room.kind]
  const Game = {
    pool: Pool,
    truth: Truth,
    poker: Poker,
    texas: Texas,
    landlord: Landlord,
    music: Library,
    dinner: Dinner,
  }[room.kind]
  return (
    <div className="playPage">
      <div className="wrap">
        <div className="spread roomTitle">
          <div>
            <h2 className="inline">
              <Icon />
              {t(zh, en)}
            </h2>
            <small>
              {t('房间号', 'Room ID')}　{room.id}
            </small>
          </div>
          <div className="actions">
            <LeaderboardButton kind={room.kind} />
            <CopyLink value={location.origin + location.pathname + '#/room/' + room.id} />
            <button className="textlink" onClick={() => post('leave')}>
              <LogOut />
              {t('退出房间', 'Leave')}
            </button>
          </div>
        </div>
        {staticSite && (
          <p className="roomInfo">
            {uid === 1
              ? t(
                  '你是房主（玩家 1）。请分享邀请链接并保持此页打开，刷新或离开会结束房间。',
                  'You host as Player 1. Share the link and keep this tab open. Reloading or leaving ends the room.',
                )
              : t('你是玩家 ', 'You are Player ') +
                uid +
                t('。房主离开后房间将关闭。', '. The room closes when the host leaves.')}
          </p>
        )}
        <div className={'room ' + room.kind}>
          <div className="table">
            <Game room={room} uid={uid} clock={clock} play={(d) => post('play', d)} />
          </div>
          <Sidebar room={room} post={post} />
        </div>
      </div>
    </div>
  )
}
