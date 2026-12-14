import React, { useState, useEffect } from 'react'
import { CalendarDays } from 'lucide-react'
import { Page, useSite, staticSite, api, errorText, Jump } from './common'
import { rehearsalPolicy, shanghaiDay } from './bookings'

export function Booking() {
  const { t, notify } = useSite()
  const today = shanghaiDay()
  const [day, select] = useState(today)
  const [rows, list] = useState([])
  const [working, busy] = useState(false)
  async function refresh(data = {}) {
    busy(true)
    try {
      list((await api('bookings', { ...data, day })).rows)
      if (data.action === 'book')
        notify(
          staticSite
            ? t('已保存本机测试预约', 'Test booking saved in this browser')
            : t('预约成功', 'Room booked'),
        )
      if (data.action === 'cancel') notify(t('已取消预约', 'Booking cancelled'))
      return true
    } catch (e) {
      notify(errorText(t, e))
    } finally {
      busy(false)
    }
  }
  useEffect(() => {
    refresh()
  }, [day])
  return (
    <Page title={['排练室预约', 'Rehearsal room']} category="Rehearsal room" photo="7095719">
      <div className="notice policy">
        <CalendarDays />
        {t(...rehearsalPolicy)}
      </div>
      {staticSite && (
        <p className="previewInfo">
          {t(
            '本机测试 · 仅在同一浏览器检查冲突，不会为你锁定实际排练室。',
            'Browser preview only. Conflicts are checked on this device. No physical room is reserved.',
          )}
        </p>
      )}
      <div className="split bookings">
        <form
          className="formPanel formGrid"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            if (await refresh({ action: 'book', ...Object.fromEntries(new FormData(form)) })) form.reset()
          }}
        >
          <label className="wide">
            {t('排练日期（上海时间）', 'Date (Shanghai time)')}
            <input
              type="date"
              value={day}
              min={today}
              required
              disabled={working}
              onChange={(e) => {
                if (e.target.value) select(e.target.value)
              }}
            />
          </label>
          <label>
            {t('开始时间', 'Start')}
            <input name="from" type="time" required />
          </label>
          <label>
            {t('结束时间', 'End')}
            <input name="to" type="time" required />
          </label>
          <label className="wide">
            {t('排练节目', 'Programme')}
            <input
              name="program"
              maxLength="80"
              required
              placeholder={t('例如 弦乐四重奏', 'e.g. String quartet')}
            />
          </label>
          <button className="btn wide" disabled={working}>
            {staticSite ? t('提交测试预约', 'Save test booking') : t('确认预约', 'Book room')}
          </button>
        </form>
        <div>
          <div className="spread">
            <h3>
              {t('当日预约', 'Bookings')} · {day}
            </h3>
            <button className="textlink" disabled={working} onClick={() => refresh()}>
              {t('刷新', 'Refresh')}
            </button>
          </div>
          {!rows.length && !working && <p>{t('当日暂无预约。', 'No bookings for this day.')}</p>}
          {rows.map((r) => (
            <div className="bookingRow spread" key={r.id}>
              <div>
                <b>
                  {r.from} – {r.to}
                </b>
                <p>{r.mine ? r.program : t('已预约', 'Reserved')}</p>
              </div>
              {r.mine && (
                <button
                  disabled={working}
                  className="textlink"
                  onClick={() => {
                    if (confirm(t('取消这次预约？', 'Cancel this booking?')))
                      refresh({ action: 'cancel', id: r.id })
                  }}
                >
                  {t('取消预约', 'Cancel booking')}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="subnav">
        <Jump to="plaza">{t('返回广场', 'Community')}</Jump>
        <Jump to="account">{t('个人中心', 'My account')}</Jump>
      </div>
    </Page>
  )
}
