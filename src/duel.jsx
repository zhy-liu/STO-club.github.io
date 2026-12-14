import React, { useState } from 'react'
import { Check, RotateCcw, Shuffle, Trophy, ArrowLeft } from 'lucide-react'
import { staticSite, api, CopyLink, errorText, External, img, useSite } from './common'
import { advanceDuel, composers } from './composers'

const eras = [
  ['巴洛克', 'Baroque'],
  ['古典主义', 'Classical'],
  ['浪漫主义', 'Romantic'],
]
const sizes = [4, 8, 16, 32]
const all = composers.map((_, i) => i)
const shuffled = (arr) => {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function Quiz() {
  const { t } = useSite()
  const quiz = 'https://composer-quiz.pages.dev/?lang=' + t('zh', 'en')
  return (
    <div className="playPage">
      <div className="wrap spread">
        <a className="textlink" href="#/club">
          <ArrowLeft />
          {t('返回俱乐部', 'Club')}
        </a>
        <External href={quiz}>{t('在原站打开', 'Open original')}</External>
      </div>
      <iframe
        className="quiz"
        title={t('你是哪位古典作曲家？', 'Which classical composer are you?')}
        src={quiz}
        allow="clipboard-write"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
      />
    </div>
  )
}
function Portrait({ index }) {
  const c = composers[index],
    { t, en } = useSite()
  return (
    <>
      <img alt="" src={img('composers/' + c.id)} />
      <h3>{t(c.name, c.en)}</h3>
      {!en && <i>{c.en}</i>}
      <small>
        {t(...eras[c.era])} · {c.dates}
      </small>
    </>
  )
}
export function Duel({ part }) {
  const { t, setUser, user, notify } = useSite()
  const [saved, store] = useState(() => (staticSite ? localStorage.getItem('sto.composer') : null))
  const symbol = staticSite ? saved : user?.composer
  const preset = (part || '').split('-').map(Number)
  const fromInvitation =
    sizes.includes(preset.length) &&
    preset.every((i) => all.includes(i)) &&
    new Set(preset).size === preset.length
  const [selection, set] = useState(() => (fromInvitation ? preset : all))
  const [queue, draw] = useState([])
  const [manage, config] = useState(false)
  const roundNumber = selection.length - queue.length + 1
  const [saving, busy] = useState(false)
  const link = location.origin + location.pathname + '#/duel/' + selection.join('-')
  function begin() {
    draw(shuffled(selection))
    config(false)
    window.scrollTo(0, 0)
  }
  async function save() {
    if (staticSite) {
      localStorage.setItem('sto.composer', String(queue[0]))
      store(String(queue[0]))
      notify(t('已保存在当前浏览器', 'Saved in this browser'))
      return
    }
    busy(true)
    try {
      setUser((await api('symbol', { composer: queue[0] })).user)
      notify(t('已保存到个人主页', 'Saved to your profile'))
    } catch (e) {
      notify(errorText(t, e))
    } finally {
      busy(false)
    }
  }
  const valid = sizes.includes(selection.length)
  return (
    <div className="playPage parchment">
      <div className="wrap spread">
        <a href="#/club" className="textlink">
          <ArrowLeft />
          {t('返回俱乐部', 'Club')}
        </a>
        {queue.length > 0 && (
          <button className="textlink" onClick={() => draw([])}>
            <RotateCcw />
            {t('重新选人', 'Reset')}
          </button>
        )}
      </div>
      <div className="duel">
        <div className="musicMark">♪　♬　♫</div>
        <h2>{t('古典音乐二选一', 'Composer showdown')}</h2>
        {!queue.length ? (
          <>
            <p>
              {t(
                '选出你更喜欢的作曲家。胜者留在左侧，迎接下一位挑战者。',
                'Pick your favourite. The winner stays on the left to face the next challenger.',
              )}
              <br />
              {t(
                '最后胜出的作曲家可以设为你的乐团象征。',
                'The last composer standing can represent you in the orchestra.',
              )}
            </p>
            {staticSite && composers[symbol] && (
              <p>
                {t('我的作曲家', 'My composer')} · {t(composers[symbol].name, composers[symbol].en)}
              </p>
            )}
            <div className="miniFaces">
              {selection.slice(0, 6).map((i) => (
                <img key={i} src={img('composers/' + composers[i].id)} alt="" />
              ))}
            </div>
            {fromInvitation && <p>{t('已载入邀请中的候选名单', 'Invited lineup loaded')}</p>}
            <div className="sizes">
              {sizes.map((n) => (
                <button
                  className={n === selection.length ? 'chosen' : ''}
                  key={n}
                  onClick={() => set(n === 32 ? all : shuffled(all).slice(0, n))}
                >
                  {n}
                  {t(' 人', '')}
                </button>
              ))}
            </div>
            <button className="textlink" onClick={() => config(!manage)}>
              {manage ? t('收起名单', 'Hide lineup') : t('自选作曲家', 'Choose composers')} ·{' '}
              {selection.length}
            </button>
            {manage && (
              <div className="options">
                <button onClick={() => set([])}>{t('清空', 'Clear')}</button>
                {eras.map((era, j) => (
                  <div key={j}>
                    <b>{t(...era)}</b>
                    <div className="tags">
                      {all
                        .filter((i) => composers[i].era === j)
                        .map((i) => (
                          <button
                            key={i}
                            className={selection.includes(i) ? 'chosen' : ''}
                            onClick={() =>
                              set(
                                selection.includes(i) ? selection.filter((n) => n !== i) : [...selection, i],
                              )
                            }
                          >
                            {t(composers[i].name, composers[i].en)}
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {valid ? (
              <div className="duelActions">
                <button className="btn" onClick={begin}>
                  <Shuffle />
                  {t('开始二选一', 'Start')} · {selection.length - 1}
                  {t(' 次选择', ' picks')}
                </button>
                <CopyLink value={link} />
              </div>
            ) : (
              <p>{t('请选满 4、8、16 或 32 位作曲家。', 'Choose 4, 8, 16 or 32 composers.')}</p>
            )}
            <External href="https://openopus.org/">
              Open Opus · {t('生卒年与肖像', 'Dates & portraits')}
            </External>
          </>
        ) : queue.length === 1 ? (
          <>
            <p>
              <Trophy size={18} /> {t('你的作曲家象征', 'Your composer')}
            </p>
            <div className="winner">
              <Portrait index={queue[0]} />
            </div>
            <div className="duelActions">
              <button disabled={saving || symbol === String(queue[0])} className="btn" onClick={save}>
                <Check />
                {symbol === String(queue[0]) ? t('已保存', 'Saved') : t('设为我的象征', 'Set as my composer')}
              </button>
              <button className="btn" onClick={begin}>
                {t('再玩一次', 'Play again')}
              </button>
              <CopyLink value={link} />
            </div>
          </>
        ) : (
          <>
            <div className="spread progressLabel" aria-live="polite" aria-atomic="true">
              <b>
                {queue.length === 2
                  ? t('最后一轮', 'Final round')
                  : roundNumber === 1
                    ? t('首轮对决', 'Opening round')
                    : t('胜者留擂', 'Winner stays')}
              </b>
              <span>
                {roundNumber} / {selection.length - 1}
              </span>
            </div>
            <progress aria-label={t('轮次', 'Round')} value={roundNumber} max={selection.length - 1} />
            <p>{t('这两位作曲家，你更喜欢谁？', 'Which composer do you prefer?')}</p>
            <div className="pair">
              {queue.slice(0, 2).map((i, side) => (
                <button key={i} onClick={() => draw(advanceDuel(queue, i))}>
                  {roundNumber > 1 && (
                    <span className="duelRole">
                      {side === 0 ? t('上轮胜者', 'Previous winner') : t('新挑战者', 'Challenger')}
                    </span>
                  )}
                  <Portrait index={i} />
                </button>
              ))}
              <i>VS</i>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
