import { featuredDishes } from './food'
import React, { useEffect, useState } from 'react'
import { foodTiers, outingBoards, plazaBoards, sampleId } from './boards'
import { rehearsalPolicy } from './bookings'
import { CalendarDays, MessageCircle, PenLine, RefreshCw, Utensils, Tickets, Footprints } from 'lucide-react'
import { staticSite, api, errorText, Page, useSite } from './common'

const boards = [
  [
    '信息科学',
    'Information Science',
    '想加入音乐信息检索课题组',
    'Interested in music information retrieval',
    '我会一点 Python，想研究如何从排练录音中辨认乐器。有没有同学能介绍开放组会或入组流程？',
    'I know some Python and want to recognise instruments in rehearsal recordings. Are there open lab meetings or application tips?',
  ],
  [
    '生命科学',
    'Life Sciences',
    '请教实验方法：怎样记录观察者之间的差异？',
    'How do you measure agreement between observers?',
    '做校园鸟类行为观察时，两位同学对同一段视频的分类不一致。大家会怎样设计记录表、评估一致性？',
    'Two observers classified bird behaviour differently in the same campus video. How would you record and compare their observations?',
  ],
  [
    '物质科学',
    'Physical Sciences',
    '弦的振动实验，怎样减小测量误差？',
    'Reducing errors in a string vibration experiment',
    '同一根弦多次测得的基频不太一样，想请教大家如何排查环境噪声和读数误差。',
    'Repeated measurements of a string’s fundamental frequency vary. How can I separate environmental noise from measurement error?',
  ],
  [
    '创意与艺术',
    'Creativity & Arts',
    '寻找音乐会节目册设计搭档',
    'Looking for a programme designer',
    '想试试把排练手稿和演奏照片排在一起，有没有喜欢摄影或版式设计的伙伴？',
    'Would anyone like to experiment with rehearsal notes and photos in a concert programme?',
  ],
  [
    '创业与管理',
    'Entrepreneurship & Management',
    '校园演出怎样做观众调研？',
    'Audience research for campus concerts',
    '想和大家做一份三分钟的小问卷，了解听众对演出时间和曲目的偏好。欢迎分享问卷设计经验。',
    'I am drafting a short survey on concert times and repertoire. What makes a good audience survey?',
  ],
  [
    '其他学科',
    'Other disciplines',
    '求助解题：傅里叶级数练习题',
    'Study help with Fourier series',
    '求带做一道方波展开练习题。我算到偶数项为零，奇数项的系数总是差一倍，有人愿意一起核对思路吗？',
    'Can someone work through a square-wave expansion with me? My odd coefficients seem off by a factor of two.',
  ],
  [
    '演出交流',
    'Performances',
    '找搭子｜一起上台演奏《如歌的行板》',
    'Looking for partners to perform Andante cantabile',
    '我拉大提琴，想约两位小提琴手、一位中提琴手和一位大提琴手，一起排一版《如歌的行板》，报名校园音乐会。周三或周五晚上都能排练，有兴趣的团友请在下面留言，告诉我你的乐器和空闲时间！',
    'I play cello and would love to perform Andante cantabile at a campus concert with two violins, a viola and another cello. I can rehearse on Wednesday or Friday evenings. Reply with your instrument and availability if you’d like to join!',
  ],
  ['美食区', 'Food'],
  [
    '音乐会演出分享',
    'Concerts & shows',
    '听完《木星》，最想和大家再排一次中段',
    'After hearing Jupiter, I want to rehearse the middle section again',
    '最打动我的是弦乐唱出主题时，圆号在后面一点点托起旋律。下次合排想换个位置听听看。大家在现场还听到了哪些平时容易忽略的细节？',
    'I loved how the horns lifted the melody as the strings introduced the theme. I’d like to listen from a different seat at our next rehearsal. What did you notice in the hall?',
  ],
  [
    '漫步申城',
    'City walks',
    '沿着苏州河，从四行仓库走到外白渡桥',
    'A Suzhou Creek walk from Sihang Warehouse to Waibaidu Bridge',
    '想挑个晴朗的傍晚，沿苏州河慢慢走，路过邮政博物馆时停下来拍张照，最后去外白渡桥看华灯初上。带相机的团友要一起吗？',
    'How about a sunset walk along Suzhou Creek? We could stop for photos by the Postal Museum and watch the lights come on at Waibaidu Bridge. Anyone bringing a camera?',
  ],
]
const outingIcons = { food: Utensils, concerts: Tickets, walks: Footprints }
const shortLabels = {
  food: ['美食区', 'Food'],
  concerts: ['演出分享', 'Shows'],
  walks: ['漫步申城', 'Walks'],
}

export function Research({ part, offline = false }) {
  const { t } = useSite()
  if (offline) {
    const board = Object.hasOwn(outingBoards, part) ? outingBoards[part] : outingBoards.food
    return (
      <Page title={['线下俱乐部', 'Outings']} category="STO Social Club" photo="master19">
        <div className="outings">
          <aside aria-label={t('线下俱乐部分区', 'Outing categories')} className="outingMenu">
            {Object.entries(outingBoards).map(([slug, id]) => {
              const Icon = outingIcons[slug]
              return (
                <a
                  key={id}
                  href={'#/offline/' + slug}
                  aria-current={board === id ? 'page' : undefined}
                  aria-label={t(...boards[id])}
                >
                  <Icon size={21} />
                  <span>{t(...boards[id])}</span>
                  <small>{t(...shortLabels[slug])}</small>
                </a>
              )
            })}
          </aside>
          <Discussion board={board} />
        </div>
      </Page>
    )
  }
  const board = part && plazaBoards.includes(+part) ? +part : plazaBoards[0]
  return (
    <Page title={['广场', 'Community']} category="STO Community" photo="7095726">
      <a className="notice policy" href="#/booking">
        <CalendarDays />
        <span>
          <b>{t('排练室预约', 'Book rehearsal room')}</b>
          {t(...rehearsalPolicy)}
        </span>
      </a>
      <div className="tabs boards">
        {plazaBoards.map((i) => (
          <a
            key={i}
            aria-current={i === board ? 'page' : undefined}
            className={i === board ? 'active' : ''}
            href={'#/plaza/' + i}
          >
            {t(boards[i][0], boards[i][1])}
          </a>
        ))}
      </div>

      <Discussion board={board} />
    </Page>
  )
}

function Discussion({ board }) {
  const { t, user, notify } = useSite()
  const food = board === outingBoards.food
  const info = boards[board]
  const [rows, list] = useState([]),
    [writing, write] = useState(false),
    [opened, show] = useState(null),
    [saving, busy] = useState(false)
  async function refresh(data = {}) {
    busy(true)
    try {
      list((await api('board', { ...data, board })).rows)
      return true
    } catch (e) {
      notify(errorText(t, e))
      return false
    } finally {
      busy(false)
    }
  }
  useEffect(() => {
    refresh()
  }, [board])
  async function submit(e, parent = null) {
    e.preventDefault()
    const form = e.target
    if (await refresh({ action: 'publish', parent, ...Object.fromEntries(new FormData(form)) })) {
      form.reset()
      write(false)
    }
  }
  const sample = { id: sampleId(board), title: t(info[2], info[3]), body: t(info[4], info[5]) }
  const samples =
    board === 6
      ? [
          sample,
          {
            id: -8,
            title: t('找音乐会搭子｜周末一起听交响乐', 'Concert buddy wanted · weekend symphony'),
            body: t(
              '想找一两位团友周末一起去上海交响音乐厅听音乐会，尤其想听贝多芬或德沃夏克的作品。可以一起选场次、各自购票，散场后再聊聊喜欢的段落。有人感兴趣吗？',
              'Anyone up for a weekend concert at Shanghai Symphony Hall? I’d especially love to hear Beethoven or Dvořák. Let’s choose a programme, buy our own tickets and chat about our favourite moments afterwards.',
            ),
          },
        ]
      : [sample]
  const remove = (row) =>
    row.id > 0 && (staticSite || row.uid === user.id || user.admin === 1) ? (
      <button
        className="textlink"
        disabled={saving}
        onClick={() => {
          if (confirm(t('删除此内容和相关回复？', 'Delete this entry and its replies?')))
            refresh({ action: 'remove', id: row.id })
        }}
      >
        {t('删除', 'Delete')}
      </button>
    ) : null

  const posts = rows.filter((p) => p.parent === null)
  return (
    <section className="discussion">
      <div className="spread">
        <h3>{t(...info)}</h3>
        <div className="actions">
          <button aria-label={t('刷新', 'Refresh')} onClick={() => refresh()}>
            <RefreshCw size={17} />
          </button>
          <button className="btn slim" onClick={() => write(!writing)}>
            <PenLine />
            {writing ? t('取消', 'Cancel') : food ? t('记一笔美味', 'Add a dish') : t('发帖', 'New post')}
          </button>
        </div>
      </div>
      {staticSite && (
        <small className="previewInfo">
          {food
            ? t(
                '以下三道菜随网站发布。你新增的美食记录仅保存在此浏览器的当前账号下。',
                'Three dishes are included on the site. New entries are saved only to your account in this browser.',
              )
            : t(
                '测试版的发帖和回复仅保存在此浏览器的当前账号下，其他团员看不到。',
                'Preview posts and replies are only visible to this account in this browser.',
              )}
        </small>
      )}

      {writing && (
        <form className="post" onSubmit={submit}>
          {food ? (
            <>
              <label>
                {t('美食名称', 'Dish')}
                <input
                  name="title"
                  required
                  maxLength={60}
                  placeholder={t('比如，葱油拌面', 'e.g. Scallion oil noodles')}
                />
              </label>
              <fieldset className="tiers">
                <legend>{t('我的评价', 'My rating')}</legend>
                {foodTiers.map((tier) => (
                  <label key={tier[0]}>
                    <input type="radio" value={tier[0]} name="tier" required />
                    <span>{t(...tier)}</span>
                  </label>
                ))}
              </fieldset>
              <label>
                {t('店名、位置或一句点评（选填）', 'Restaurant, location or notes (optional)')}
                <textarea
                  name="body"
                  rows={3}
                  maxLength={480}
                  placeholder={t(
                    '在哪里吃到的？有什么特别的地方？',
                    'Where did you have it? What stood out?',
                  )}
                />
              </label>
            </>
          ) : (
            <>
              <input required name="title" placeholder={t('标题', 'Title')} maxLength={90} />
              <textarea
                required
                rows={4}
                name="body"
                maxLength={1800}
                placeholder={t('想交流什么？', 'What would you like to discuss?')}
              />
            </>
          )}
          <button disabled={saving} className="btn">
            <PenLine />
            {food ? t('保存记录', 'Save dish') : t('发布', 'Post')}
          </button>
        </form>
      )}
      {food ? (
        <div className="foodBoard">
          {foodTiers.map((tier, i) => {
            const list = posts.filter((post) => post.tier === tier[0])
            const picks = featuredDishes.filter((dish) => dish.tier === tier[0])
            return (
              <section className={'tierRow tier' + i} key={tier[0]}>
                <h4>{t(...tier)}</h4>
                <div>
                  {picks.map((dish) => (
                    <article key={dish.title[0]}>
                      <h4>{t(...dish.title)}</h4>
                      <small>{t(...dish.place)}</small>
                    </article>
                  ))}
                  {list.map((p) => (
                    <article key={p.id}>
                      <h4>{p.title}</h4>
                      {p.body && <p>{p.body}</p>}
                      <div className="spread">
                        <small>
                          {p.name} · {new Date(p.created).toLocaleDateString()}
                        </small>
                        {remove(p)}
                      </div>
                    </article>
                  ))}
                  {!list.length && !picks.length && <small>{t('还没有记录', 'No entries yet')}</small>}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        [...posts, ...samples].map((p) => {
          const replies = rows.filter((r) => r.parent === p.id)
          return (
            <div className="post" key={p.id}>
              <small>
                {p.id < 0
                  ? t('测试帖 · 示例内容', 'Demo · Example post')
                  : p.name + ' · ' + new Date(p.created).toLocaleDateString()}
              </small>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <div className="actions">
                <button className="textlink" onClick={() => show(opened === p.id ? null : p.id)}>
                  <MessageCircle />
                  {t('回复', 'Replies')} ({replies.length})
                </button>
                {remove(p)}
              </div>
              {opened === p.id && (
                <>
                  {replies.reverse().map((r) => (
                    <div key={r.id} className="reply">
                      <b>{r.name}</b>
                      <p>{r.body}</p>
                      {remove(r)}
                    </div>
                  ))}
                  <form className="inline" onSubmit={(e) => submit(e, p.id)}>
                    <input
                      required
                      name="body"
                      maxLength={1800}
                      placeholder={t('写下回复', 'Write a reply')}
                    />
                    <button className="btn slim" disabled={saving}>
                      {t('发送', 'Send')}
                    </button>
                  </form>
                </>
              )}
            </div>
          )
        })
      )}
    </section>
  )
}
