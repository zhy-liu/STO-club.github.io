import React, { useState } from 'react'
import { Check, Plus, Vote } from 'lucide-react'
import { cleanChoice, dinnerPicks, duplicateChoice } from './food'
import { useSite } from './common'

export function Dinner({ room, play }) {
  const { t, notify } = useSite()
  const [draft, edit] = useState('')
  const { options, counts, choice } = room.game
  const total = counts.reduce((sum, n) => sum + n, 0)
  const best = Math.max(...counts)
  const tied = counts.filter((n) => n === best).length > 1
  const name = (i) => (dinnerPicks[i] ? t(...dinnerPicks[i].title) : options[i])
  function add(e) {
    e.preventDefault()
    const text = cleanChoice(draft)
    if (!text) return notify(t('请填写菜名或餐厅', 'Enter a dish or restaurant.'))
    if (duplicateChoice(options, text))
      return notify(t('已有这个选项，可以直接投票。', 'That option already exists. Vote for it below.'))
    play({ action: 'add', text })
    edit('')
  }
  return (
    <section className="dinnerPoll">
      <span className="eyebrow">After rehearsal</span>
      <h2>{t('排练完吃什么？', 'What’s for dinner?')}</h2>
      <p>
        {t(
          '分享房间链接，邀请团友一起决定。每人一票，可改投或撤票，退出房间后撤回本人的票。',
          'Invite your section to decide together. One vote per participant. Change or undo it at any time. Leaving removes your vote.',
        )}
      </p>
      <form className="inline" onSubmit={add}>
        <input
          aria-label={t('新选项', 'New option')}
          required
          maxLength={40}
          placeholder={t('菜名或餐厅', 'Dish or restaurant')}
          value={draft}
          onChange={(e) => edit(e.target.value)}
        />
        <button className="btn slim" disabled={options.length >= 48}>
          <Plus />
          {t('添加选项', 'Add option')}
        </button>
      </form>
      <div className="spread voteSummary" role="status">
        <b>
          {!total
            ? t('等你投出第一票', 'Cast the first vote')
            : tied
              ? t('目前并列领先', 'Tied for first')
              : t('暂时领先 · ', 'Leading · ') + name(counts.indexOf(best))}
        </b>
        <small>
          {total} / {room.people.length} {t('人已投票', 'voted')}
        </small>
      </div>
      {options.map((option, i) => {
        const selected = choice === i,
          percent = total ? Math.round((100 * counts[i]) / total) : 0
        return (
          <button
            key={i}
            className="voteOption"
            type="button"
            aria-pressed={selected}
            onClick={() => play({ action: 'vote', index: selected ? null : i })}
          >
            <span>
              <strong>{name(i)}</strong>
              {dinnerPicks[i] && <small>{t(...dinnerPicks[i].place)}</small>}
            </span>
            <span className="voteCount">
              {counts[i]}
              {t(' 票', ' votes')} · {percent}%
            </span>
            <span className="voteAction">
              {selected ? <Check /> : <Vote />}
              {selected ? t('撤票', 'Undo') : t('投票', 'Vote')}
            </span>
            <span className="voteBar">
              <i style={{ width: percent + '%' }} />
            </span>
          </button>
        )
      })}
    </section>
  )
}
