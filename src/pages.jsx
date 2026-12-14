import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Maximize2,
  Pause,
  Play,
  Search,
  UsersRound,
  X,
} from 'lucide-react'
import { Page, Jump, External, Title, useSite, img, pad } from './common'
import { tracks, sections, terms, roles, members, sources, history } from './data'

const slides = [
  {
    photo: 37377494,
    label: 'Since 2016',
    title: ['上海科技大学管弦乐团', 'ShanghaiTech Orchestra'],
    sub: ['ShanghaiTech Orchestra', '上海科技大学管弦乐团'],
    url: 'about',
    link: ['走进乐团', 'Our orchestra'],
  },
  {
    photo: 'master22',
    label: 'Masterclass  ·  2026',
    title: ['与费城交响乐团相遇', 'A musical exchange'],
    sub: ['一堂从倾听开始的大师课', 'A masterclass with The Philadelphia Orchestra'],
    url: 'history',
    link: ['乐团历史', 'Our history'],
  },
  {
    photo: 4425015,
    label: 'Orchestra Sections',
    title: ['弦乐、管乐与打击乐', 'Meet the sections'],
    sub: ['三个声部，共同谱写舞台上的声音', 'Strings, winds and percussion'],
    url: 'sections',
    link: ['探索声部', 'The sections'],
  },
]
const conductorPhoto = img('pan-wenshuang')

function GroupPhoto() {
  const { t } = useSite()
  const dialog = useRef(null)
  const alt = t('上海科技大学管弦乐团成员在楼梯上合影', 'ShanghaiTech Orchestra members on the staircase')
  const src = img('sto-group')
  return (
    <>
      <button
        className="group-photo"
        aria-label={t('放大乐团合照', 'Enlarge orchestra photograph')}
        onClick={() => dialog.current.showModal()}
      >
        <img loading="lazy" src={src} width="1280" height="1920" alt={alt} />
        <span>
          <Maximize2 size={17} />
        </span>
      </button>
      <dialog
        className="photo-viewer"
        ref={dialog}
        aria-label={alt}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <button aria-label={t('关闭', 'Close')} onClick={() => dialog.current.close()}>
          <X />
        </button>
        <img loading="lazy" src={src} alt={alt} />
      </dialog>
    </>
  )
}

export function Home() {
  const hero = useRef(null)
  const { t, en } = useSite(),
    [index, select] = useState(0),
    [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
    s = slides[index]
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const top = hero.current
    const main = top.parentElement
    const feature = main.querySelector('.feature')
    const clamp = (n) => Math.min(1, Math.max(0, n))
    let frame
    function render() {
      frame = 0
      if (media.matches) return
      const heroBox = top.getBoundingClientRect()
      const featureBox = feature.getBoundingClientRect()
      const progress = clamp(-heroBox.top / heroBox.height)
      const passing = clamp((innerHeight - featureBox.top) / (innerHeight + featureBox.height))
      top.style.setProperty('--scroll', progress.toFixed(4))
      feature.style.setProperty('--pass', passing.toFixed(4))
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(render)
    }
    // Scrolling stays native. Unobserved content is always visible.
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const { target, isIntersecting } of entries)
                if (isIntersecting) {
                  target.classList.remove('waiting')
                  observer.unobserve(target)
                }
            },
            { rootMargin: '0px 0px -3% 0px' },
          )
        : null
    if (observer && !media.matches) {
      main
        .querySelectorAll('.block .heading,.cover,.leaders .person,.feature > div,.cards > *, .news > a')
        .forEach((el) => {
          if (el.getBoundingClientRect().top < innerHeight * 0.95) return
          el.style.setProperty(
            '--delay',
            Math.min(4, Array.from(el.parentNode.children).indexOf(el)) * 65 + 'ms',
          )
          el.classList.add('reveal', 'waiting')
          observer.observe(el)
        })
    }
    render()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    media.addEventListener('change', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      media.removeEventListener('change', update)
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    // Fetch the next slide during the current one, so slow connections don't leave a blank frame.
    const next = new Image()
    next.fetchPriority = 'low'
    next.src = img(slides[(index + 1) % slides.length].photo)
  }, [index])
  useEffect(() => {
    if (paused) return
    let timer
    function schedule() {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(() => select((index + 1) % slides.length), 7000)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [index, paused])
  return (
    <>
      <section ref={hero} className={'hero slide' + index} aria-label={t('乐团精选', 'Highlights')}>
        <img
          key={s.photo}
          alt={
            [
              t('悉尼歌剧院音乐厅 · 场景配图', 'Sydney Opera House · illustrative photograph'),
              t('费城交响乐团大师课现场', 'Philadelphia Orchestra masterclass'),
              t('弦乐演奏 · 场景配图', 'Strings · illustrative photograph'),
            ][index]
          }
          className="heroPhoto"
          src={img(s.photo)}
          fetchPriority="high"
        />
        <div className="heroShade" />
        <div className="wrap heroInner">
          <div
            key={index}
            className="heroCopy"
            aria-live={paused ? 'polite' : 'off'}
            onFocus={(e) => {
              if (e.target.matches(':focus-visible')) setPaused(true)
            }}
          >
            <span className="eyebrow">{s.label}</span>
            <h1>
              {!en && index === 0 ? (
                <>
                  上海科技大学<span style={{ whiteSpace: 'nowrap' }}>管弦乐团</span>
                </>
              ) : (
                t(...s.title)
              )}
            </h1>
            <div className={'subtitle ' + (index ? 'short' : '')}>{t(...s.sub)}</div>
            <div className="actions">
              <a className="btn light" href={'#/' + s.url}>
                {t(...s.link)}
                <ArrowRight />
              </a>
              <a className="btn ghost" href="#/music">
                <Headphones />
                {t('线上音乐室', 'Music room')}
              </a>
            </div>
          </div>
          <div className="heroFoot">
            <div className="indicator">
              <span>{pad(index + 1)}</span>
              <div>
                {slides.map((slide, i) => (
                  <button
                    key={i}
                    className={i === index ? 'on' : ''}
                    onClick={() => select(i)}
                    aria-label={t(...slide.title)}
                    aria-pressed={index === i}
                  />
                ))}
              </div>
              <small>{pad(slides.length)}</small>
            </div>
            <div className="institutions">
              <a href="https://www.shanghaitech.edu.cn/" target="_blank" rel="noopener noreferrer">
                <img
                  src={import.meta.env.BASE_URL + 'assets/identity/shanghaitech.svg'}
                  width="332"
                  height="89"
                  alt={t('上海科技大学', 'ShanghaiTech University')}
                />
              </a>
              <a href="https://shangdao.shanghaitech.edu.cn/" target="_blank" rel="noopener noreferrer">
                <img
                  src={import.meta.env.BASE_URL + 'assets/identity/shangdao.svg'}
                  width="250"
                  height="89"
                  alt={t('上海科技大学上道书院', 'Shangdao College')}
                />
              </a>
            </div>
            <div className="arrows">
              <button
                className="round"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? t('播放轮播图', 'Play slideshow') : t('暂停轮播图', 'Pause slideshow')}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              {[-1, 1].map((n) => (
                <button
                  className="round"
                  aria-label={n === 1 ? t('下一张', 'Next slide') : t('上一张', 'Previous slide')}
                  key={n}
                  onClick={() => select((index + n + slides.length) % slides.length)}
                >
                  {n === 1 ? <ChevronRight /> : <ChevronLeft />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="wrap block repertoire">
        <Title title={['本学期排练曲目', 'This semester’s repertoire']} category="Repertoire">
          <a className="textlink" href="#/observe">
            {t('申请旁听排练', 'Attend a rehearsal')}
            <ArrowUpRight />
          </a>
        </Title>
        <div className="covers">
          {tracks.map((track, i) => (
            <a key={i} href={'#/music/' + i} className="cover">
              <div>
                <img src={img('cover' + i)} alt="" />
                <span className="round">
                  <Play size={15} fill="currentColor" />
                </span>
              </div>
              <p>{t(...track.composer)}</p>
              <h3>{t(...track.name)}</h3>
            </a>
          ))}
        </div>
      </section>
      <section className="wrap leadership block">
        <Title title={['指挥与本届负责人', 'Conductor & leadership']} category="Our People">
          <Jump to="history">{t('历届名单', 'All terms')}</Jump>
        </Title>
        <div className="leaders">
          {[['潘文爽', 'Pan Wenshuang'], ...terms[0]].map(([zh, name, face], i) => (
            <a
              key={zh}
              href={'#/' + ['conductor', 'history', 'strings', 'winds', 'percussion'][i]}
              className="person"
            >
              {i === 0 ? (
                <i className="conductor-avatar">
                  <img loading="lazy" src={conductorPhoto} alt={t(zh, name)} />
                </i>
              ) : (
                <img loading="lazy" src={img('avatars/' + face)} alt={t('临时头像', 'Placeholder')} />
              )}
              <div>
                <h4>{t(zh, name)}</h4>
                <small>{i ? t(...roles[i - 1]) : t('乐团指挥', 'Conductor')}</small>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="feature" id="about-sto">
        <GroupPhoto />
        <div>
          <Title title={['关于乐团', 'Our orchestra']} category="About STO" />
          <p>
            {t(
              '2016 年 11 月 2 日，一群热爱古典音乐的同学成立了上海科技大学管弦乐团。从每周的声部分排到夏季专场，来自不同学院的团员一起排练、策划演出，也共同管理乐团。',
              'ShanghaiTech students founded the orchestra on 2 November 2016. From weekly sectionals to the summer concert, musicians across the university share the work of rehearsing, programming and running the orchestra.',
            )}
          </p>
          <a className="textlink" href="#/about">
            {t('了解更多', 'Learn more')}
            <ArrowRight />
          </a>
        </div>
      </section>
      <section className="wrap block">
        <Title category="Our Sections" title={['乐团声部', 'Our sections']}>
          <Jump to="roster">{t('全团名册', 'Roster')}</Jump>
        </Title>
        <SectionCards />
      </section>
      <section className="wrap block news">
        <Title category="Highlights" title={['乐团纪事', 'Highlights']}>
          <Jump to="history">{t('乐团历史', 'History')}</Jump>
        </Title>
        {history
          .slice(-3)
          .reverse()
          .map((h) => (
            <a key={h[0]} href={'#/history/' + h[0]}>
              <em>{h[0]}</em>
              <h3>{h[en ? 2 : 1]}</h3>
              <ArrowUpRight />
            </a>
          ))}
      </section>
      <section className="support">
        <div className="wrap block">
          <Title category="Support & Partnerships" title={['支持与合作', 'Support & partnerships']} />
          <div className="cards three">
            <article>
              <h3>{t('演出合作', 'Concert collaborations')}</h3>
              <p>
                {t(
                  '与校内外乐团和演奏家共同策划专场，从室内乐到交响作品，分享同一个舞台。',
                  'Guest musicians and fellow ensembles join us on stage for chamber music and symphonic concerts.',
                )}
              </p>
              <Jump to="history/2025">{t('回顾「林籁音澜」', 'Our summer concert')}</Jump>
            </article>
            <article>
              <h3>{t('艺术交流', 'Artistic exchange')}</h3>
              <p>
                {t(
                  '在大师课和联合排练中，与职业音乐家一起推敲音色、分句与声部之间的平衡。',
                  'In masterclasses and joint rehearsals we explore colour, phrasing and balance with professional musicians.',
                )}
              </p>
              <Jump to="history/2026">{t('费城交响乐团大师课', 'Philadelphia Orchestra masterclass')}</Jump>
            </article>
            <article>
              <h3>{t('团务支持', 'Behind the scenes')}</h3>
              <p>
                {t(
                  '整理分谱、记录排练、设计海报和协调舞台，演出离不开幕后的每一份支持。',
                  'Preparing parts, documenting rehearsals, designing posters and coordinating the stage all help make a concert possible.',
                )}
              </p>
              <Jump to="about">{t('了解乐团', 'About us')}</Jump>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
export function About({ conductor }) {
  const { t } = useSite()
  return (
    <Page
      title={conductor ? ['乐团指挥', 'Our conductor'] : ['走进乐团', 'About the orchestra']}
      photo={conductor ? 'master22' : '7095718'}
      category={conductor ? 'Conductor' : 'ShanghaiTech Orchestra'}
    >
      <div className="split">
        {conductor ? (
          <img
            className="conductor-portrait"
            src={conductorPhoto}
            alt={t('乐团指挥潘文爽手持指挥棒', 'Conductor Pan Wenshuang holding her baton')}
          />
        ) : (
          <figure>
            <img src={img('prize0')} alt="" />
            <figcaption>
              {t(
                '乐团录制《长征交响曲》第二乐章',
                'Recording the second movement of the Long March Symphony',
              )}{' '}
              · <External href={sources.prize}>{t('图源 · 上海科技大学', 'ShanghaiTech')}</External>
            </figcaption>
          </figure>
        )}
        <article>
          {conductor ? (
            <>
              <Title title={['潘文爽', 'Pan Wenshuang']} category="Pan Wenshuang" />
              <p>
                {t(
                  '潘文爽，本科及硕士均毕业于上海音乐学院，先后师从张锐、林大叶和张国勇教授。在校期间，她还参加了帕努拉、桑德林国际指挥大师班。',
                  'Pan Wenshuang earned her bachelor’s and master’s degrees at the Shanghai Conservatory of Music. She studied with Zhang Rui, Lin Daye and Zhang Guoyong, and attended international conducting masterclasses with Panula and Sanderling.',
                )}
              </p>
              <p>
                {t(
                  '在她的指挥下，上海科技大学管弦乐团凭丁善德《长征交响曲》第二乐章，获得全国第六届大学生艺术展演上海市一等奖。她也曾担任上海大地之歌室内交响乐团驻团指挥，并执棒上海立信会计金融学院合唱团。',
                  'She led ShanghaiTech Orchestra to a first prize in Shanghai at the sixth National University Student Art Exhibition with music from Ding Shande’s Long March Symphony. Her work also includes the Shanghai Song of the Earth Chamber Symphony Orchestra and the choir of Shanghai Lixin University of Accounting and Finance.',
                )}
              </p>
              <External href={sources.conductor}>
                {t('上道书院 · 指挥介绍', 'Shangdao College profile')}
              </External>
            </>
          ) : (
            <>
              <Title title={['上海科技大学管弦乐团', 'ShanghaiTech Orchestra']} category="Since 2016" />
              <p>
                {t(
                  '乐团由上科大学生于 2016 年 11 月 2 日创立。团员来自不同学院，既是排练和演出的乐手，也负责谱务、宣传与演出协调。弦乐、管乐、打击乐是日常排练的三个主要声部，曲目需要时也会加入键盘等乐器。',
                  'Founded by ShanghaiTech students on 2 November 2016, the orchestra draws players from across the university. Members also look after the music library, publicity and concert logistics. Strings, winds and percussion form the core of the ensemble, with keyboards and other instruments as needed.',
                )}
              </p>
              <p>
                {t(
                  '乐团以春季、夏季音乐会为代表性演出，曾与上海爱乐乐团同台，也与费城交响乐团的演奏家一起研习合奏。2021 年，乐团获得全国第六届大学生艺术展演上海市一等奖。',
                  'Alongside spring and summer concerts, students have shared the stage with the Shanghai Philharmonic and studied with musicians of The Philadelphia Orchestra. In 2021, the ensemble earned a Shanghai first prize at the sixth National University Student Art Exhibition.',
                )}
              </p>
              <External href={sources.about}>{t('校方乐团介绍', 'University profile')}</External>
            </>
          )}
        </article>
      </div>
      <div className="subnav">
        <Jump to={conductor ? 'about' : 'conductor'}>
          {conductor ? t('乐团简介', 'About') : t('乐团指挥 · 潘文爽', 'Conductor · Pan Wenshuang')}
        </Jump>
        <Jump to="history">{t('乐团历史', 'History')}</Jump>
        <Jump to="roster">{t('全团名册', 'Roster')}</Jump>
      </div>
    </Page>
  )
}
export function History() {
  const { t, en } = useSite()
  return (
    <Page title={['乐团历史', 'Our history']} category="Orchestra History" photo="prize0">
      <Title title={['历届团长与声部长', 'Student leadership']} category="Leadership" />
      <p className="muted">
        {t('头像为临时虚拟形象。', 'Temporary avatars are shown in place of portraits.')}
      </p>
      {terms.map((term, i) => (
        <div className="term" key={i}>
          <h3>{i ? t('上届', 'Previous term') : t('本届', 'Current term')}</h3>
          {roles.map((role, j) => (
            <div className="person" key={j}>
              {term[j] ? <img alt="" src={img('avatars/' + term[j][2])} /> : <i>—</i>}
              <div>
                <h4>{term[j] ? t(term[j][0], term[j][1]) : '—'}</h4>
                <small>{t(...role)}</small>
              </div>
            </div>
          ))}
        </div>
      ))}
      <section className="block">
        <Title title={['乐团纪事', 'Milestones']} category="Milestones" />
        {history
          .slice()
          .reverse()
          .map((h) => (
            <div className="event" id={'year' + h[0]} key={h[0]}>
              <em>{h[0]}</em>
              <article>
                <h3>{h[en ? 2 : 1]}</h3>
                <p>{h[en ? 4 : 3]}</p>
                <External href={sources[h[5]]}>{t('阅读原文', 'University report')}</External>
              </article>
              <img src={img(h[6])} loading="lazy" alt="" />
            </div>
          ))}
      </section>
    </Page>
  )
}
function SectionCards() {
  const { t } = useSite()
  return (
    <div className="cards three">
      {sections.map((s) => (
        <a key={s.id} href={'#/' + s.id}>
          <img loading="lazy" src={img(s.photo)} alt="" />
          <div>
            <h3>{t(...s.name)}</h3>
            <ArrowUpRight />
          </div>
        </a>
      ))}
    </div>
  )
}
export function Sections({ current }) {
  const { t } = useSite(),
    i = sections.indexOf(current)
  return current ? (
    <Page
      title={current.name}
      photo={current.photo}
      category={'Section 0' + (i + 1) + ' / ' + current.name[1]}
    >
      <div className="split">
        <article>
          <Title category="Instruments" title={['声部乐器', 'Instruments']} />
          <p>{t(...current.text)}</p>
          <div className="tags">
            {current.instruments.map((ins) => (
              <span key={ins[0]}>{t(...ins)}</span>
            ))}
          </div>
        </article>
        <article>
          <Title title={['荣誉会员', 'Honorary members']} category="Honorary Members" />
          {current.honor.length ? (
            current.honor.map((n) => <p key={n}>{n}</p>)
          ) : (
            <p className="muted">{t('名单待公布', 'To be announced')}</p>
          )}
          <p>
            {t('本届声部长', 'Section head')}　{t(...terms[0][i + 1])}
          </p>
          <Jump to="join">{t('加入我们', 'Join us')}</Jump>
        </article>
      </div>
      <section className="sectionMembers">
        <Title
          category="Section members"
          title={['声部成员 · ' + current.names.length, 'Members · ' + current.names.length]}
        >
          <Jump to="roster">{t('全团名册', 'Full roster')}</Jump>
        </Title>
        <small>
          {t(
            '以下昵称、头像和乐器分配均为示例。',
            'Nicknames, avatars and instrument assignments are illustrative.',
          )}
        </small>
        <MemberGrid items={members.filter((member) => member.section === current)} />
      </section>
      <div className="subnav">
        {sections.map((s) => (
          <Jump to={s.id} key={s.id}>
            {t(...s.name)}
          </Jump>
        ))}
      </div>
    </Page>
  ) : (
    <Page title={['乐团与成员', 'Sections & members']}>
      <SectionCards />
      <div className="subnav">
        <Jump to="roster">{t('全团名册', 'Roster')}</Jump>
      </div>
    </Page>
  )
}
function MemberGrid({ items, showSection = false }) {
  const { t } = useSite()
  return (
    <div className="people">
      {items.map((p) => (
        <div className="person" key={p.id}>
          <img src={img('avatars/' + p.face)} alt="" loading="lazy" />
          <div>
            <h4>{t(...p.name)}</h4>
            <small>
              {showSection && t(...p.section.name) + ' · '}
              {t(...p.instrument)}
            </small>
          </div>
        </div>
      ))}
    </div>
  )
}
export function Roster({ part }) {
  const { t } = useSite(),
    [query, set] = useState('')
  const items = members.filter(
    (p) =>
      (!part || p.section.id === part) &&
      [...p.name, ...p.instrument].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  )
  return (
    <Page title={['全团名册', 'Orchestra roster']} photo="master19">
      <div className="notice">
        <UsersRound />
        {t(
          '名册预览 · 45 位成员的昵称、头像和乐器分配均为示例。',
          'Roster preview · All 45 names, avatars and instrument assignments are examples.',
        )}
      </div>
      <div className="filters">
        <div className="tabs">
          {[{ id: '', name: ['全部', 'All'] }, ...sections].map((s) => (
            <a key={s.id} className={s.id === (part || '') ? 'active' : ''} href={'#/roster/' + s.id}>
              {t(...s.name)} {s.names?.length || 45}
            </a>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input
            placeholder={t('搜索昵称或乐器', 'Name or instrument')}
            value={query}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <MemberGrid items={items} showSection />
      {!items.length && <p>{t('未找到匹配的成员', 'No matches found')}</p>}
    </Page>
  )
}
