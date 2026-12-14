import React, { useEffect, useState } from 'react'
import { MessageCircle, PenLine, RefreshCw } from 'lucide-react'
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
]
export function Research({ part }) {
  const { t, user, notify } = useSite()
  const board = Number.isInteger(+part) && boards[+part] ? +part : 0,
    info = boards[board]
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
    if (!staticSite) refresh()
  }, [board])
  async function submit(e, parent = null) {
    e.preventDefault()
    const form = e.target
    if (await refresh({ action: 'publish', parent, ...Object.fromEntries(new FormData(form)) })) {
      form.reset()
      write(false)
    }
  }
  const sample = { id: -1 - board, title: t(info[2], info[3]), body: t(info[4], info[5]) }
  const remove = (row) =>
    !staticSite && row.id > 0 && (row.uid === user.id || user.admin === 1) ? (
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
  return (
    <Page title={['学习科研交流合作', 'Study & research']} category="Study & Research" photo="7095726">
      <div className="tabs boards">
        {boards.map(([zh, en], i) => (
          <a key={i} className={i === board ? 'active' : ''} href={'#/research/' + i}>
            {t(zh, en)}
          </a>
        ))}
      </div>
      <div className="spread">
        <h3>{t(...info)}</h3>
        {staticSite ? (
          <small>{t('示例讨论 · 公开版只读', 'Sample discussions · Read only')}</small>
        ) : (
          <div className="actions">
            <button aria-label={t('刷新', 'Refresh')} onClick={() => refresh()}>
              <RefreshCw size={17} />
            </button>
            <button className="btn slim" onClick={() => write(!writing)}>
              <PenLine />
              {writing ? t('取消', 'Cancel') : t('发帖', 'New post')}
            </button>
          </div>
        )}
      </div>
      {writing && (
        <form className="post" onSubmit={(e) => submit(e)}>
          <input required name="title" placeholder={t('标题', 'Title')} maxLength={90} />
          <textarea
            required
            rows={4}
            maxLength={1800}
            name="body"
            placeholder={t('想交流什么？', 'What would you like to discuss?')}
          />
          <button disabled={saving} className="btn">
            {t('发布', 'Post')}
          </button>
        </form>
      )}
      {[...rows.filter((p) => p.parent === null), sample].map((p) => {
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
            {!staticSite && (
              <div className="actions">
                <button className="textlink" onClick={() => show(opened === p.id ? null : p.id)}>
                  <MessageCircle />
                  {t('回复', 'Replies')} ({replies.length})
                </button>
                {remove(p)}
              </div>
            )}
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
                  <input required name="body" maxLength={1800} placeholder={t('写下回复', 'Write a reply')} />
                  <button className="btn slim" disabled={saving}>
                    {t('发送', 'Send')}
                  </button>
                </form>
              </>
            )}
          </div>
        )
      })}
    </Page>
  )
}
