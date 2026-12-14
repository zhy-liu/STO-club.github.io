import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Trophy, Medal, X, ChevronDown } from 'lucide-react'
import { avatar, useSite } from './common'
import { gameTitles, topFive } from './leaderboards'

export function LeaderboardButton({ kind }) {
  const { t } = useSite()
  const [open, setOpen] = useState(false)
  if (!Object.hasOwn(gameTitles, kind)) return null
  return (
    <>
      <button
        type="button"
        className="textlink rankButton"
        aria-haspopup="dialog"
        aria-label={t(...gameTitles[kind]) + t('排行榜', ' leaderboard')}
        onClick={() => setOpen(true)}
      >
        <Trophy aria-hidden="true" />
        {t('排行榜', 'Leaderboard')}
      </button>
      {open && createPortal(<Leaderboard initial={kind} close={() => setOpen(false)} />, document.body)}
    </>
  )
}

function Leaderboard({ initial, close }) {
  const { t } = useSite()
  const [kind, select] = useState(initial)
  const dialog = useRef()
  const points = ['pool', 'poker', 'texas', 'landlord'].includes(kind)
    ? t('游戏积分', 'Points')
    : t('参与积分', 'Activity pts')
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  return (
    <dialog
      className="modal rankDialog"
      ref={dialog}
      onClose={close}
      aria-labelledby="rankTitle"
      aria-describedby="rankNote"
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close()
      }}
    >
      <div>
        <button
          type="button"
          className="close icon"
          aria-label={t('关闭排行榜', 'Close leaderboard')}
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <span className="eyebrow">STO Club · Top 5</span>
        <div className="rankHeader">
          <h2 id="rankTitle">{t('游戏排行榜', 'Leaderboard')}</h2>
          <label>
            <select
              aria-label={t('选择游戏', 'Select game')}
              value={kind}
              onChange={(e) => select(e.target.value)}
            >
              {Object.entries(gameTitles).map(([id, title]) => (
                <option key={id} value={id}>
                  {t(...title)}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>
        <table aria-label={t(...gameTitles[kind]) + t('前五名', ' top five')}>
          <thead>
            <tr>
              <th scope="col">{t('排名', 'Rank')}</th>
              <th scope="col">{t('团员', 'Member')}</th>
              <th scope="col">{points}</th>
            </tr>
          </thead>
          <tbody>
            {topFive(kind).map(({ member, score }, i) => (
              <tr key={member.id}>
                <td>
                  <span className="place">
                    {i < 3 && <Medal size={19} aria-hidden="true" />}
                    {i + 1}
                  </span>
                </td>
                <th scope="row">
                  <div className="rankMember">
                    <img width="44" height="44" alt="" src={avatar(member.face)} />
                    <div>
                      {t(...member.name)}
                      <small>
                        {t(...member.section.name)} · {t(...member.instrument)}
                      </small>
                    </div>
                  </div>
                </th>
                <td>{score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p id="rankNote">
          {t(
            '示例榜单 · 使用虚拟团员和模拟积分，实际对局不会影响排名。',
            'Demo roster and sample points. Playing does not change the rankings.',
          )}
        </p>
      </div>
    </dialog>
  )
}
