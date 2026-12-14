import React, { useState } from 'react'
import { LeaderboardButton } from './leaderboard'
import { gameTitles } from './leaderboards'
import { hostRoom } from './peer-room'
import { ArrowLeft, UsersRound } from 'lucide-react'
import { useSite, errorText } from './common'
import { start, play, view } from '../server/games.mjs'
import { Poker, Texas, Landlord, Truth, Pool } from './games'

const options = {
  pool: [Pool, 1, 2],
  truth: [Truth, 2, 12],
  poker: [Poker, 2, 6],
  texas: [Texas, 2, 6],
  landlord: [Landlord, 3, 3],
}
// Shared-device games stay here. Online games transition to the room route.
export function Table({ kind }) {
  const { t, notify } = useSite()
  const [room, setRoom] = useState(null)
  const [covered, cover] = useState(false)
  if (!Object.hasOwn(options, kind)) return <a href="#/club">{t('返回俱乐部', 'Back to club')}</a>
  const [Game, min, max] = options[kind]
  const seat = (i) => t('玩家 ', 'Player ') + i
  const uid = room?.game.phase === 'draw' ? room.game.ready.length + 1 : (room?.game.turn ?? 1)
  const title = t(...gameTitles[kind])
  function begin(count) {
    setRoom({
      kind,
      people: Array.from({ length: count }, (_, i) => ({ id: i + 1, name: seat(i + 1) })),
      game: start(kind, 1),
    })
    cover(false)
  }
  function move(data) {
    const next = structuredClone(room)
    try {
      play(next, uid, data)
      const g = next.game
      if (g.hands && g.phase !== 'show' && (data.action === 'deal' || g.turn !== uid)) cover(true)
      setRoom(next)
    } catch (e) {
      notify(errorText(t, e))
    }
  }
  return (
    <div className={kind === 'pool' ? 'playPage localPool' : 'playPage'}>
      <div className="wrap">
        <div className="spread roomTitle">
          <a href="#/club" className="textlink">
            <ArrowLeft />
            {t('返回俱乐部', 'Club')}
          </a>
          <LeaderboardButton kind={kind} />
          {room && (
            <button className="textlink" onClick={() => setRoom(null)}>
              {t('重新选人数', 'Change players')}
            </button>
          )}
        </div>
        <div className="room localTable">
          <div className="table">
            {!room ? (
              <div className="empty">
                <h2>{title}</h2>
                <button className="btn" onClick={() => hostRoom(kind)}>
                  <UsersRound /> {t('创建联机房间', 'Create online room')}
                </button>
                <small>
                  {t(
                    '创建后分享邀请链接，房主需保持页面打开。联机使用 WebRTC，请只邀请信任的朋友。',
                    'Share the invitation and keep this tab open as host. Only invite trusted friends over WebRTC.',
                  )}
                </small>
                <div className="sameDevice">{t('同屏游戏', 'Play on this device')}</div>
                <div className="actions">
                  {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
                    <button className="btn outline" onClick={() => begin(n)} key={n}>
                      {n}
                      {t(' 人', n === 1 ? ' player' : ' players')}
                    </button>
                  ))}
                </div>
              </div>
            ) : covered ? (
              <div className="empty">
                <h3>
                  {t('请将屏幕交给 ', 'Pass the device to ')}
                  {seat(uid)}
                </h3>
                <button className="btn" onClick={() => cover(false)}>
                  {t('查看我的手牌', 'View my hand')}
                </button>
              </div>
            ) : (
              <>
                <div className="spread">
                  <small>
                    {title} · {t('同屏模式', 'Shared device')}
                  </small>
                  {room.game.phase !== 'show' && <b>{seat(uid)}</b>}
                </div>
                <Game uid={uid} room={view(room, uid)} clock={0} play={move} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
