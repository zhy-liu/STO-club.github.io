import React, { useState, useRef, useEffect } from 'react'
import { useSite } from './common'
import { pockets, simulate } from './pool.mjs'
const prompts = {
  truth: [
    ['哪段旋律最容易让你在排练后一路哼回宿舍？', 'What tune do you hum all the way home?'],
    ['如果可以换一个声部，你想去哪一组？', 'Which section would you try for a day?'],
    ['哪一次上台前你最紧张？', 'When did you get the worst stage fright?'],
    ['哪首曲子改变了你对古典音乐的印象？', 'What piece changed your mind about classical music?'],
    ['你最想邀请哪位音乐家来排练？', 'Which musician would you invite to rehearsal?'],
    ['你最难忘的一次合奏是什么？', 'What ensemble moment will you never forget?'],
    ['如果只能保留一张专辑，你会选哪一张？', 'Which album would you keep if you could only keep one?'],
    ['你第一次听现场音乐会是什么时候？', 'When did you first hear live music?'],
    ['最近哪位团员帮过你？', 'Which member helped you recently?'],
    ['哪首歌最适合给你的科研生活配乐？', 'What would be the soundtrack to your research?'],
  ],
  dare: [
    ['用三个表情描述贝多芬的第五交响曲。', 'Describe Beethoven’s Fifth with three emoji.'],
    ['用文字模仿一件乐器，让大家猜。', 'Type the sound of an instrument and let others guess.'],
    ['为你所在的声部想一句招新口号。', 'Pitch a slogan to recruit players for your section.'],
    ['给下一场音乐会起一个电影名。', 'Give the next concert a movie title.'],
    ['分享一条你最喜欢的音乐链接。', 'Share a favourite recording link.'],
    ['用一句话感谢今天的排练伙伴。', 'Thank a rehearsal partner in one sentence.'],
    ['用四个字给今天的心情命名。', 'Capture your mood in four words.'],
    ['写一句押韵的排练提醒。', 'Write a rhyming rehearsal reminder.'],
    ['为定音鼓写一句广告词。', 'Write an ad for timpani.'],
    ['把你的名字改编成一串音符发出来。', 'Turn your name into musical notes and post it.'],
  ],
}
export function Truth({ room, uid, play }) {
  const { t } = useSite(),
    g = room.game,
    me = g.turn === uid
  return (
    <div className="truthPanel">
      <div className="eyebrow">Round {g.round}</div>
      <h3>
        {me
          ? t('轮到你了', 'Your turn')
          : t('轮到 ', 'Next up · ') + room.people.find((p) => p.id === g.turn)?.name}
      </h3>
      {g.prompt ? (
        <>
          <small>{g.prompt.type === 'truth' ? t('真心话', 'Truth') : t('大冒险', 'Dare')}</small>
          <h2>{t(...prompts[g.prompt.type][g.prompt.index])}</h2>
        </>
      ) : (
        <div className="truthChoices">
          {['truth', 'dare'].map((action, i) => (
            <button key={i} disabled={!me} onClick={() => play({ action })}>
              <i>{i ? '♠' : '♡'}</i>
              {i ? t('大冒险', 'Dare') : t('真心话', 'Truth')}
            </button>
          ))}
        </div>
      )}
      <p>
        {!room.id
          ? t('当面回答，或直接跳过。', 'Answer aloud or pass.')
          : t('在房间聊天里回答，或直接跳过。', 'Answer in the chat, or pass.')}
      </p>
      {me && (
        <button className="btn outline" onClick={() => play({ action: 'next' })}>
          {t('下一位 / 跳过', 'Next / Pass')}
        </button>
      )}
    </div>
  )
}
const hands = [
  ['高牌', 'High card'],
  ['一对', 'Pair'],
  ['两对', 'Two pair'],
  ['三条', 'Three of a kind'],
  ['顺子', 'Straight'],
  ['同花', 'Flush'],
  ['葫芦', 'Full house'],
  ['四条', 'Four of a kind'],
  ['同花顺', 'Straight flush'],
]
function Cards({ cards, swap, toggle }) {
  return (
    <div className="hand">
      {cards?.map((n, i) => (
        <button
          key={n}
          className={((n >= 13 && n <= 38) || n === 53 ? 'red ' : '') + (swap?.includes(i) ? 'held' : '')}
          disabled={!toggle}
          onClick={() => toggle?.(i)}
          aria-pressed={swap?.includes(i)}
        >
          {n >= 52
            ? 'J' + (n - 51)
            : ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'][n % 13]}
          <br />
          {n >= 52 ? (n === 52 ? '☆' : '★') : '♠♥♦♣'[Math.floor(n / 13)]}
        </button>
      ))}
    </div>
  )
}
export function Poker({ room, uid, play }) {
  const { t } = useSite(),
    [swap, select] = useState([]),
    { phase, ready, hands: cards, results } = room.game
  const locked = ready?.includes(uid)
  useEffect(() => {
    if (phase !== 'draw') select([])
  }, [phase])
  return (
    <div className="pokerPanel">
      <h3>{t('五张换牌', 'Five-card draw')}</h3>
      <p>
        {t(
          '每人五张牌，可换 0 至 3 张。所有人确认后亮牌，按标准扑克手牌比大小。',
          'Five cards each. Exchange up to three, then reveal all hands. Standard poker rankings apply.',
        )}
      </p>
      {phase === 'lobby' && room.people.length < 2 && (
        <p>{t('请邀请至少一位团员加入。', 'Invite at least one more player.')}</p>
      )}
      {phase === 'draw' && (
        <>
          <Cards
            cards={cards[uid]}
            swap={locked ? [] : swap}
            toggle={
              locked
                ? null
                : (i) =>
                    select(
                      swap.includes(i) ? swap.filter((k) => k !== i) : swap.length < 3 ? [...swap, i] : swap,
                    )
            }
          />
          {locked ? (
            <p>
              {t('等待其他玩家', 'Waiting for others')} · {ready.length}/{room.people.length}
            </p>
          ) : (
            <button className="btn" onClick={() => play({ swap })}>
              {swap.length
                ? t('更换 ' + swap.length + ' 张', 'Exchange ' + swap.length)
                : t('不换牌，确认', 'Keep all five')}
            </button>
          )}
        </>
      )}
      {phase === 'show' &&
        results.map(({ id, tier, score }) => (
          <div key={id}>
            <b>
              {score === results[0].score ? t('胜出 · ', 'Winner · ') : ''}
              {room.people.find((p) => p.id === id).name}　{t(...hands[tier])}
            </b>
            <Cards cards={cards[id]} />
          </div>
        ))}
      {phase !== 'draw' && (
        <button disabled={room.people.length < 2} className="btn" onClick={() => play({ action: 'deal' })}>
          {phase === 'show' ? t('再来一局', 'Deal again') : t('发牌', 'Deal')}
        </button>
      )}
    </div>
  )
}
const colors = ['#fff9ef', '#ffc848', '#4275e6', '#dc4347', '#9056c2', '#f48a39', '#2dbe94']
export function Pool({ room, uid, play, clock }) {
  const { t } = useSite(),
    canvas = useRef(),
    g = room.game,
    me = g.turn === uid
  const [power, strength] = useState(74),
    [angle, aim] = useState(0),
    [moving, busy] = useState(false)
  useEffect(() => {
    let frame
    const { last } = g
    const frames =
      last && Date.now() + clock < g.until ? simulate(last.before, last.angle, last.power).frames : []
    const ctx = canvas.current.getContext('2d')
    function paint() {
      const cursor = last ? Math.max(0, Math.floor((Date.now() + clock - last.at) * 0.06)) : 0
      const balls = frames[cursor] || g.balls
      busy(!!frames[cursor])
      ctx.setTransform(2, 0, 0, 2, 48, 48)
      ctx.fillStyle = '#482b1e'
      ctx.fillRect(-24, -24, 848, 448)
      ctx.fillStyle = '#0b453c'
      ctx.fillRect(-15, -15, 830, 430)
      const felt = ctx.createRadialGradient(400, 170, 20, 400, 200, 470)
      felt.addColorStop(0, '#258679')
      felt.addColorStop(1, '#0c6155')
      ctx.fillStyle = felt
      ctx.fillRect(0, 0, 800, 400)
      function disk(x, y, r, fill) {
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      pockets.forEach(([x, y]) => disk(x, y, 21, '#121411'))
      if (!frames[cursor] && me && !g.over) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, 800, 400)
        ctx.clip()
        const c = balls[0]
        ctx.translate(c.x, c.y)
        ctx.rotate(angle)
        ctx.setLineDash([8, 7])
        ctx.lineWidth = 1.2
        ctx.strokeStyle = '#fffb'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(930, 0)
        ctx.stroke()
        ctx.fillStyle = '#e6c08b'
        ctx.fillRect(-350 - power / 2, -3, 325, 6)
        ctx.restore()
      }
      balls.forEach(({ x, y, out }, i) => {
        if (out) return
        disk(x + 1, y + 3, 14, '#0003')
        const glow = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 15)
        glow.addColorStop(0, '#fff')
        glow.addColorStop(0.26, colors[i])
        glow.addColorStop(0.72, colors[i])
        glow.addColorStop(1, '#18120f')
        disk(x, y, 13, glow)
        if (i) {
          disk(x, y, 7, '#fff')
          ctx.fillStyle = '#181712'
          ctx.font = 'bold 11px Arial'
          ctx.textAlign = 'center'
          ctx.fillText(i, x, y + 4)
        }
      })
      if (frames[cursor]) frame = requestAnimationFrame(paint)
    }
    paint()
    return () => cancelAnimationFrame(frame)
  }, [g.until, angle, power, me, clock, g.turn, g.balls.length])
  function point(e) {
    if (!me || moving || g.over) return
    const box = e.currentTarget.getBoundingClientRect(),
      b = g.balls[0]
    aim(
      Math.atan2(
        ((e.clientY - box.top) * 448) / box.height - 24 - b.y,
        ((e.clientX - box.left) * 848) / box.width - 24 - b.x,
      ),
    )
  }
  const best = Math.max(...room.people.map((p) => g.points[p.id] || 0))
  return (
    <div className="poolPanel">
      <div className="spread score">
        {room.people.map((p) => (
          <b key={p.id}>
            {p.name} · {g.points[p.id] || 0}
            {g.over && (g.points[p.id] || 0) === best ? ' ★' : ''}
          </b>
        ))}
      </div>
      <canvas
        ref={canvas}
        width={1696}
        height={896}
        aria-label={t('台球桌，点击或拖动瞄准', 'Pool table. Tap or drag to aim.')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          point(e)
        }}
        onPointerMove={(e) => {
          if (e.buttons) point(e)
        }}
      />
      <div className="spread">
        <b>
          {moving
            ? t('击球中…', 'In motion…')
            : g.over
              ? t('本局结束', 'Game over')
              : me
                ? t('轮到你击球', 'Your shot')
                : t('等待对方击球', 'Opponent’s shot')}
        </b>
        {!moving && g.last?.foul && <span>{t('白球落袋，本杆不得分', 'Scratch. No points.')}</span>}
      </div>
      <div className="poolControls">
        <label>
          {t('力度', 'Power')} {power}%
          <input
            type="range"
            min="1"
            max="100"
            value={power}
            onChange={(e) => strength(Number(e.target.value))}
          />
        </label>
        <button className="btn" disabled={!me || moving || g.over} onClick={() => play({ angle, power })}>
          {t('击球', 'Shoot')}
        </button>
        {(g.over || uid === room.people[0].id) && (
          <button className="textlink" disabled={moving} onClick={() => play({ action: 'reset' })}>
            {t('重新摆球', 'Reset')}
          </button>
        )}
      </div>
      <p>
        {t(
          '点击桌面瞄准，调节力度后击球。每进一颗彩球得一分，可继续击球。白球落袋或未进球则换人，清台时得分高者获胜。',
          'Tap the table to aim. Set power and shoot. Pocket a colour for a point and another turn. A miss or scratch passes the turn. Highest score wins.',
        )}
      </p>
    </div>
  )
}

export function Texas({ room, uid, play }) {
  const { t } = useSite(),
    g = room.game,
    me = g.turn === uid
  const [amount, raise] = useState(4)
  const max = g.phase === 'bet' ? g.bet[uid] + g.stack[uid] : 100
  const min = Math.min(max, g.target + g.minRaise)
  useEffect(() => {
    if (me) raise(min)
  }, [me, min])
  const owes = me ? g.target - g.bet[uid] : 0
  return (
    <div className="pokerPanel">
      <h3>{t('德州扑克', 'Texas hold’em')}</h3>
      <p>
        {t(
          '每局 100 枚虚拟筹码，盲注 1 / 2。用两张底牌与五张公共牌组成最强五张牌。',
          '100 play chips per hand, blinds 1 / 2. Make the best five-card hand from your two cards and the board.',
        )}
      </p>
      {g.phase !== 'lobby' && (
        <>
          <div className="seats">
            {room.people.map((p) => (
              <span key={p.id} className={g.turn === p.id ? 'currentSeat' : ''}>
                {p.name} {g.dealer === p.id ? 'Ⓓ' : ''} ·{' '}
                {g.folded.includes(p.id) ? t('弃牌', 'Folded') : g.stack[p.id] + ' / ' + g.bet[p.id]}
              </span>
            ))}
          </div>
          <p>
            {t('剩余筹码 / 本轮下注', 'Stack / current bet')}　·　{t('底池', 'Pot')}{' '}
            {Object.values(g.total).reduce((a, b) => a + b, 0)}
          </p>
          <b>{t('公共牌', 'Board')}</b>
          {!g.board.length ? ' —' : <Cards cards={g.board} />}
          {g.phase === 'bet' ? (
            <>
              <p>{t('我的底牌', 'My cards')}</p>
              <Cards cards={g.hands[uid]} />
              {me ? (
                <div className="actions">
                  <button className="btn outline slim" onClick={() => play({ action: 'fold' })}>
                    {t('弃牌', 'Fold')}
                  </button>
                  <button className="btn slim" onClick={() => play({ action: 'call' })}>
                    {owes ? t('跟注 ', 'Call ') + Math.min(owes, g.stack[uid]) : t('过牌', 'Check')}
                  </button>
                  {max > g.target && (
                    <>
                      <input
                        aria-label={t('加注至', 'Raise to')}
                        type="number"
                        min={min}
                        max={max}
                        value={amount}
                        onChange={(e) => raise(e.target.value)}
                      />
                      <button
                        disabled={amount < min || amount > max}
                        className="btn slim"
                        onClick={() => play({ action: 'raise', amount: Number(amount) })}
                      >
                        {Number(amount) === max
                          ? t('全下', 'All in')
                          : t('加注至', 'Raise to') + ' ' + amount}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <p>
                  {t('等待 ', 'Waiting for ')}
                  {room.people.find((p) => p.id === g.turn)?.name}
                </p>
              )}
            </>
          ) : (
            g.results.map((r) => (
              <div key={r.id}>
                <b>
                  {room.people.find((p) => p.id === r.id).name}　{r.tier != null ? t(...hands[r.tier]) : ''}　
                  {r.net > 0 ? '+' : ''}
                  {r.net}
                </b>
                {r.tier != null && <Cards cards={g.hands[r.id]} />}
              </div>
            ))
          )}
        </>
      )}
      {g.phase !== 'bet' && (
        <button className="btn" disabled={room.people.length < 2} onClick={() => play({ action: 'deal' })}>
          {room.people.length < 2 ? t('等待其他玩家', 'Invite a player') : t('发牌', 'Deal')}
        </button>
      )}
    </div>
  )
}
const rank = (c) => (c >= 52 ? c : ((c % 13) + 12) % 13)
export function Landlord({ room, uid, play }) {
  const { t } = useSite(),
    g = room.game,
    me = g.turn === uid
  const [selected, set] = useState([])
  const player = (id) => room.people.find((p) => p.id === id)?.name
  useEffect(() => set([]), [g.turn, g.phase, g.hands?.[uid]?.length])
  const playing = g.phase === 'playing'
  return (
    <div className="pokerPanel landlordPanel">
      <h3>{t('斗地主', 'Dou Dizhu')}</h3>
      <p>
        {t(
          '三人叫分，最高分拿底牌。全不叫则重发。地主单独对战两名农民，任一人先出完牌即为本方获胜。',
          'Three players bid for the bottom cards. All pass redeals. The landlord faces the other two players. First to go out wins for their side.',
        )}
      </p>
      <div className="seats">
        {room.people.map((p) => (
          <span key={p.id} className={p.id === g.turn ? 'currentSeat' : ''}>
            {p.name} {p.id === g.landlord ? t('地主', 'Landlord') : ''} {g.counts?.[p.id] ?? ''}{' '}
            {g.bids?.some((b) => b.uid === p.id) &&
              ' · ' + g.bids.find((b) => b.uid === p.id).bid + t(' 分', ' bid')}
          </span>
        ))}
      </div>
      {g.phase === 'show' && (
        <h3>
          {g.winner === g.landlord ? t('地主胜出', 'Landlord wins') : t('农民胜出', 'Farmers win')} ·{' '}
          {player(g.winner)}
        </h3>
      )}
      {g.bottom && (
        <div className="inline">
          {t('底牌', 'Bottom')}
          <Cards cards={g.bottom} />
        </div>
      )}
      {g.prev && (
        <>
          <div className="inline">
            {player(g.prev.uid)}
            <Cards cards={g.prev.cards} />
          </div>
          {!!g.passes && <small>{t('上家不出', 'Previous player passed')}</small>}
        </>
      )}
      {g.turn && <p>{me ? t('轮到你了', 'Your turn') : t('等待 ', 'Waiting for ') + player(g.turn)}</p>}
      {g.hands && g.phase !== 'show' && (
        <Cards
          cards={[...g.hands[uid]].sort((a, b) => rank(a) - rank(b))}
          swap={selected}
          toggle={
            me && playing
              ? (i) => set(selected.includes(i) ? selected.filter((j) => j !== i) : [...selected, i])
              : null
          }
        />
      )}
      {me && g.phase === 'bid' && (
        <div className="actions">
          {[0, 1, 2, 3].map((bid) => (
            <button
              className="btn slim"
              key={bid}
              disabled={!!bid && bid <= g.high}
              onClick={() => play({ action: 'bid', bid })}
            >
              {bid ? bid + t(' 分', ' bid') : t('不叫', 'Pass')}
            </button>
          ))}
        </div>
      )}
      {playing && me && (
        <div className="actions">
          <button
            className="btn slim"
            disabled={!selected.length}
            onClick={() =>
              play({
                action: 'cards',
                cards: [...g.hands[uid]]
                  .sort((a, b) => rank(a) - rank(b))
                  .filter((_, i) => selected.includes(i)),
              })
            }
          >
            {t('出牌', 'Play cards')}
          </button>
          <button className="btn slim outline" onClick={() => set([])}>
            {t('重选', 'Clear')}
          </button>
          <button className="btn slim outline" disabled={!g.prev} onClick={() => play({ action: 'pass' })}>
            {t('不出', 'Pass')}
          </button>
        </div>
      )}
      {['lobby', 'show'].includes(g.phase) && (
        <button className="btn" disabled={room.people.length < 3} onClick={() => play({ action: 'deal' })}>
          {room.people.length < 3 ? t('等待三人到齐', 'Waiting for three players') : t('发牌', 'Deal')}
        </button>
      )}
      <details>
        <summary>{t('出牌规则', 'Rules')}</summary>
        <p>
          {t(
            '单张、对子、三张、三带一或一对、五张起顺子、三对起连对、飞机及单张或对子翅膀、四带二或两对。2 和王不能连。相同牌型和张数才能比较，炸弹压普通牌，王炸最大。连续两家不出，由上一手重新领出。',
            'Play singles, pairs, triples with optional single or pair, straights of 5+, consecutive pairs of 3+, airplanes with optional wings, or four with two singles or pairs. Runs stop at A. Beat the same type and length, or play a bomb. Both jokers beat everything. Two passes reset the lead.',
          )}
        </p>
      </details>
    </div>
  )
}
