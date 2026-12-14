import React, { useState } from 'react'
import { Check, Download, FileText, ReceiptText, Send, Trash2 } from 'lucide-react'
import { Page, Title, api, staticSite, errorText, useSite } from './common'
import { sections, tracks } from './data'
import { shanghaiDay } from './bookings'

const applicationFields = [
  ['name', '姓名', 'Full name', '请输入姓名', 'Your full name', 50],
  ['grade', '年级', 'Year of study', '例如 2025 级本科生', 'e.g. Class of 2028', 40],
  ['college', '学院', 'School', '请输入所在学院', 'Your school or department', 100],
  ['instrument', '乐器', 'Instrument', '选择或输入主修乐器', 'Select or type your instrument', 60],
  ['years', '乐龄（年）', 'Years of playing', '不足一年可填小数', 'e.g. 3.5', 6],
  ['availability', '可排练时间', 'Availability', '例如 每周三、周五晚上', 'e.g. Wednesdays after 6 pm', 120],
  [
    'experience',
    '合奏经历与自我介绍',
    'Musical background',
    '可以分享喜欢的曲目、参与过的演出或想加入乐团的原因。',
    'Tell us about concerts you have played, your favourite music or why you want to join.',
    1000,
  ],
]
const observationFields = [
  applicationFields[0],
  ['email', '联系邮箱', 'Email', '用于接收旁听安排', 'For rehearsal arrangements', 160],
  ['visitDay', '希望旁听的日期', 'Preferred date', '', '', 10],
  ['visitors', '旁听人数', 'Group size', '含本人', 'Including you', 2],
  ['piece', '希望旁听的曲目', 'Preferred piece', '', '', 150],
  [
    'note',
    '旁听目的或备注',
    'Interests or notes',
    '最想了解哪一段排练？',
    'What would you like to hear?',
    500,
  ],
]
const feedbackFields = [
  ['topic', '反馈类型', 'Category', '', '', 50],
  ['area', '相关页面', 'Page or feature', '', '', 60],
  ['rating', '体验评分', 'Rating', '', '', 1],
  [
    'suggestion',
    '具体意见',
    'Your feedback',
    '你遇到了什么问题？希望增加哪些功能？',
    'What happened? What could we improve?',
    480,
  ],
]
const questionnaires = {
  apply: {
    title: ['加入我们', 'Join us'],
    fields: applicationFields,
    category: 'Join the Orchestra',
    file: 'application',
  },
  observe: {
    title: ['申请旁听排练', 'Attend a rehearsal'],
    fields: observationFields,
    category: 'Open Rehearsal',
    file: 'rehearsal',
  },
  feedback: {
    title: ['意见反馈', 'Feedback'],
    fields: feedbackFields,
    category: 'STO Feedback',
    file: 'feedback',
  },
}
const choices = {
  piece: [
    ['不限曲目', 'No preference'],
    ...tracks.map(({ name, composer }) => [
      composer[0] + '《' + name[0] + '》',
      composer[1] + ' · ' + name[1],
    ]),
  ],
  topic: [
    ['页面显示', 'Layout'],
    ['使用问题', 'Problem'],
    ['功能建议', 'Suggestion'],
    ['内容纠错', 'Correction'],
    ['其他', 'Other'],
  ],
  area: [
    ['首页', 'Home'],
    ['乐团与成员', 'Members'],
    ['音乐室', 'Music room'],
    ['线上俱乐部', 'Club'],
    ['线下俱乐部', 'Outings'],
    ['申请旁听排练', 'Attend a rehearsal'],
    ['广场', 'Community'],
    ['排练室预约', 'Rehearsal room'],
    ['个人中心', 'Account'],
    ['其他', 'Other'],
  ],
  rating: [1, 2, 3, 4, 5].map((n) => [n + ' 分', n + ' / 5']),
}
function Answers({ entry, fields }) {
  const { t } = useSite()
  return (
    <dl className="answers">
      {fields.map(([key, zh, en]) => (
        <div key={key}>
          <dt>{t(zh, en)}</dt>
          <dd>{entry[key] || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Questionnaire({ kind }) {
  const { fields, title, category, file } = questionnaires[kind]
  const feedback = kind === 'feedback',
    observe = kind === 'observe'
  const { t, notify } = useSite()
  const [entry, setEntry] = useState(null)
  const [busy, working] = useState(false)
  const [sent, submitted] = useState(false)
  async function send() {
    working(true)
    try {
      await api(kind, entry)
      submitted(true)
    } catch (e) {
      notify(errorText(t, e))
    } finally {
      working(false)
    }
  }
  const text =
    entry &&
    [
      t('上海科技大学管弦乐团', 'ShanghaiTech Orchestra') + ' · ' + t(...title),
      ...fields.map(([key, zh, en]) => t(zh, en) + '　' + (entry[key] || '—')),
    ].join('\n\n')
  return (
    <Page title={title} category={category} photo={feedback ? '7095719' : '7095718'}>
      <div className="joinLayout">
        <article>
          {feedback ? (
            <>
              <Title title={['反馈问卷', 'Share your thoughts']} category="Your experience" />
              <p>
                {t(
                  '遇到页面显示或使用问题，或者想提个新点子？欢迎告诉我们。评分从 1 分（不满意）到 5 分（很满意）。',
                  'Report issues or suggest improvements. Rate your experience from 1 (poor) to 5 (excellent).',
                )}
              </p>
              <div className="notice">
                <FileText size={20} />
                {staticSite
                  ? t(
                      '可下载反馈或前往 GitHub 公开提交。请勿填写个人隐私信息，预览不会发送内容。',
                      'Download your responses or post publicly on GitHub. Leave out private details. Previewing sends nothing.',
                    )
                  : t(
                      '预览并确认提交后，乐团管理员可以查看意见。',
                      'After confirmation your feedback is available to the orchestra administrators.',
                    )}
              </div>
            </>
          ) : (
            <>
              <Title
                title={observe ? ['旁听问卷', 'Rehearsal visit'] : ['入团问卷', 'Orchestra application']}
                category="Application"
              />
              <p>
                {observe
                  ? t(
                      '想听一首作品如何从分声部练习到合奏？请选择希望旁听的日期和曲目。实际排练安排及可旁听人数以乐团确认为准。',
                      'Choose a date and piece you would like to hear. The orchestra will need to confirm the schedule and available seats.',
                    )
                  : t(
                      '你平时演奏什么乐器？什么时候能和大家一起排练？欢迎介绍一下自己，让我们认识你。',
                      'What do you play, and when can you rehearse? Tell us a little about yourself.',
                    )}
              </p>
              <div className="notice">
                <FileText size={20} />
                {staticSite
                  ? t(
                      '填写后可预览并下载问卷。此页不会上传资料，也不会自动报名。',
                      'Preview and download your answers. This page does not upload data or submit an application.',
                    )
                  : t(
                      '请在预览页确认信息。提交后，乐团管理员可以查看问卷。',
                      'Review your answers before sending them to the orchestra administrators.',
                    )}
              </div>
            </>
          )}
        </article>
        <div className="formPanel">
          <form
            hidden={!!entry}
            className="formGrid"
            onSubmit={(e) => {
              e.preventDefault()
              const data = Object.fromEntries(new FormData(e.currentTarget))
              for (const k of Object.keys(data)) data[k] = data[k].trim()
              if (fields.slice(0, 5).some(([key]) => !data[key]))
                return notify(t('请完整填写必填项', 'Please fill in all required fields.'))
              setEntry(data)
            }}
          >
            <datalist id="instruments">
              {sections
                .flatMap((section) => section.instruments)
                .map((ins) => (
                  <option key={ins[0]} value={t(...ins)} />
                ))}
            </datalist>
            {fields.map(([key, zh, en, hint, english, limit], i) => (
              <label
                key={key}
                className={
                  ['experience', 'suggestion', 'rating', 'piece', 'note'].includes(key) ? 'wide' : ''
                }
              >
                {t(zh, en)}
                {i > 4 ? t('（选填）', ' (optional)') : ''}
                {choices[key] ? (
                  <select name={key} required defaultValue="">
                    <option value="" disabled>
                      {t('请选择', 'Choose an option')}
                    </option>
                    {choices[key].map((option, i) => (
                      <option key={i} value={key === 'rating' ? i + 1 : t(...option)}>
                        {t(...option)}
                      </option>
                    ))}
                  </select>
                ) : ['experience', 'suggestion', 'note'].includes(key) ? (
                  <textarea
                    required={i < 5}
                    name={key}
                    rows={4}
                    maxLength={limit}
                    placeholder={t(hint, english)}
                  />
                ) : (
                  <input
                    name={key}
                    placeholder={t(hint, english)}
                    required={i < 5}
                    maxLength={limit}
                    list={key === 'instrument' ? 'instruments' : undefined}
                    {...(key === 'email' ? { type: 'email', pattern: '.+@.+[.].+' } : {})}
                    {...(key === 'visitDay' ? { type: 'date', min: shanghaiDay() } : {})}
                    {...(key === 'visitors' ? { type: 'number', min: 1, max: 99, step: 1 } : {})}
                    {...(key === 'years'
                      ? { type: 'number', min: 0, max: 100, step: '0.1', inputMode: 'decimal' }
                      : {})}
                  />
                )}
              </label>
            ))}
            <div className="actions wide">
              <button className="btn">
                <FileText />
                {t('预览问卷', 'Review answers')}
              </button>
              <button type="reset" className="textlink">
                {t('清空重填', 'Clear form')}
              </button>
            </div>
          </form>
          {entry && (
            <div>
              <h3>
                {sent ? t('问卷已提交', 'Application submitted') : t('问卷预览', 'Review your answers')}
              </h3>
              <Answers entry={entry} fields={fields} />
              {feedback && staticSite && (
                <p>
                  {t(
                    '点击后会将内容带到 GitHub，登录并在新页面确认提交后才会公开。',
                    'The button passes these answers to GitHub. Sign in and submit there to make them public.',
                  )}
                </p>
              )}
              <div className="actions">
                {!staticSite && !sent && (
                  <button className="btn" disabled={busy} onClick={send}>
                    <Send />
                    {t('确认提交', 'Submit application')}
                  </button>
                )}
                {staticSite && feedback && (
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams({
                        title: entry.topic + ' · ' + entry.area,
                        body: text,
                      })
                      window.open(
                        'https://github.com/zhy-liu/STO-club.github.io/issues/new?' + params,
                        '_blank',
                        'noopener,noreferrer',
                      )
                    }}
                  >
                    {t('前往 GitHub 公开反馈', 'Open public GitHub form')}
                  </button>
                )}
                {staticSite && (
                  <a
                    className={feedback ? 'btn outline' : 'btn'}
                    download={'STO-' + file + '.txt'}
                    href={'data:text/plain;charset=utf-8,' + encodeURIComponent('\uFEFF' + text)}
                  >
                    <Download />
                    {t('下载问卷', 'Download answers')}
                  </a>
                )}
                {!sent && (
                  <button className="textlink" disabled={busy} onClick={() => setEntry(null)}>
                    {t('返回修改', 'Edit answers')}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}

export function Applications() {
  const { t, notify } = useSite()
  const [rows, list] = useState(null)
  async function load() {
    try {
      list((await api('applications')).rows)
    } catch (e) {
      notify(errorText(t, e))
    }
  }
  return (
    <section className="sectionMembers">
      <Title title={['入团、旁听与意见反馈', 'Applications & feedback']} category="Responses">
        <button className="btn slim outline" onClick={load}>
          {rows ? t('刷新', 'Refresh') : t('查看问卷', 'View responses')}
        </button>
      </Title>
      {rows?.length === 0 && <p>{t('暂无问卷', 'No applications yet.')}</p>}
      {rows?.map(({ id, created, entry, kind }) => (
        <details className="formPanel" key={id}>
          <summary>
            {t(...questionnaires[kind].title)} · {entry.name || entry.topic} ·{' '}
            {entry.instrument || entry.area || entry.visitDay} · {new Date(created).toLocaleDateString()}
          </summary>
          <Answers entry={entry} fields={questionnaires[kind].fields} />
        </details>
      ))}
    </section>
  )
}
const categories = [
  ['排练场地', 'Rehearsal space'],
  ['乐谱与印刷', 'Scores & printing'],
  ['演出交通', 'Travel'],
  ['乐器耗材', 'Instrument supplies'],
  ['其他', 'Other'],
]
export function Expenses() {
  const { t, user, notify } = useSite()
  const key = 'sto.expenses.preview.' + (staticSite ? user.name : user.id)
  const [rows, list] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]')
    } catch {
      return []
    }
  })
  const [open, toggle] = useState(false)
  function save(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      list(next)
      return true
    } catch {
      notify(t('浏览器无法保存记录，请检查存储设置。', 'Check your browser storage settings.'))
      return false
    }
  }
  function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (!data.purpose.trim()) return notify(t('请填写费用用途', 'Describe the expense.'))
    if (
      save([
        {
          id: crypto.randomUUID(),
          date: data.date,
          category: Number(data.category),
          cents: Math.round(Number(data.amount) * 100),
          purpose: data.purpose.trim(),
        },
        ...rows,
      ])
    ) {
      toggle(false)
      notify(t('测试申请已保存在本机', 'Test request saved on this device'))
    }
  }
  const now = new Date()
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  return (
    <section className="sectionMembers expenses" id="expenses">
      <Title category="Reimbursement" title={['报销申请（测试）', 'Reimbursement (test)']}>
        <button className="btn slim" onClick={() => toggle(!open)}>
          <ReceiptText />
          {open ? t('取消', 'Cancel') : t('新建申请', 'New request')}
        </button>
      </Title>
      <p>
        {t(
          '仅在此浏览器中模拟报销流程，不会提交财务审批。请使用示例信息，勿填写银行卡号等个人资料。',
          'This demo stays in this browser. Nothing is sent for payment. Use sample details and leave out personal and banking information.',
        )}
      </p>
      {open && (
        <form className="formPanel formGrid" onSubmit={submit}>
          <label>
            {t('费用类型', 'Category')}
            <select name="category">
              {categories.map((label, i) => (
                <option key={i} value={i}>
                  {t(...label)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('费用日期', 'Expense date')}
            <input type="date" name="date" max={today} defaultValue={today} required />
          </label>
          <label>
            {t('金额（元）', 'Amount (CNY)')}
            <input
              type="number"
              min="0.01"
              step="0.01"
              name="amount"
              placeholder="0.00"
              inputMode="decimal"
              required
            />
          </label>
          <label>
            {t('费用用途', 'Purpose')}
            <input
              name="purpose"
              required
              maxLength="160"
              placeholder={t('例如 音乐会分谱印刷', 'e.g. Printing orchestral parts')}
            />
          </label>
          <div className="actions wide">
            <button className="btn">
              <Check />
              {t('提交测试申请', 'Submit test request')}
            </button>
          </div>
        </form>
      )}
      {rows.length === 0 && !open && (
        <p className="noExpenses">{t('暂无测试申请', 'No test requests yet.')}</p>
      )}
      {rows.map((row) => (
        <div key={row.id} className="expenseRow">
          <div>
            <small>
              {row.date} · {t(...categories[row.category])}
            </small>
            <h4>{row.purpose}</h4>
          </div>
          <b>¥{(row.cents / 100).toFixed(2)}</b>
          <small>{t('已提交（测试）', 'Submitted (test)')}</small>
          <button
            className="textlink"
            onClick={() => {
              if (confirm(t('删除这条测试申请？', 'Delete this test request?')))
                save(rows.filter((r) => r.id !== row.id))
            }}
          >
            <Trash2 size={16} />
            {t('删除', 'Delete')}
          </button>
        </div>
      ))}
    </section>
  )
}
