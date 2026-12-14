export const sources = {
  about: 'https://life.shanghaitech.edu.cn/2022/0107/c9387a257342/page.htm',
  conductor: 'https://shangdao.shanghaitech.edu.cn/2025/0916/c14962a1115147/page.htm',
  origin:
    'https://www.shanghaitech.edu.cn/_upload/article/files/38/a2/7a91fbbb4e5eb46c3152185b9dcc/44f15ef4-c456-4dcf-a624-ec690e4cf5e5.pdf#page=2',
  prize: 'https://www.shanghaitech.edu.cn/2021/0620/c1001a66299/page.htm',
  summer: 'https://www.shanghaitech.edu.cn/2025/0702/c15079a1112433/page.htm',
  master: 'https://www.shanghaitech.edu.cn/2026/1124/c1001a1130172/page.htm',
}
export const history = [
  [
    2016,
    '乐团成立',
    'The orchestra is founded',
    '11 月 2 日，来自不同学院的同学组建了上海科技大学管弦乐团。',
    'On 2 November, students from across ShanghaiTech founded the orchestra.',
    'about',
    'first1',
  ],
  [
    2019,
    '与上海爱乐乐团同台',
    'On stage with the Shanghai Philharmonic',
    '国庆音乐会上，乐团与学生合唱团合作，以《我爱你，中国》开场。',
    'The orchestra and the university choir opened the National Day concert with I Love You, China.',
    'origin',
    'bio2',
  ],
  [
    2021,
    '获上海市一等奖',
    'First prize in Shanghai',
    '乐团以丁善德《长征交响曲》第二乐章，获全国第六届大学生艺术展演上海市一等奖。',
    'The second movement of Ding Shande’s Long March Symphony earned first prize in Shanghai at the sixth National University Student Art Exhibition.',
    'prize',
    'prize0',
  ],
  [
    2025,
    '「林籁音澜」专场音乐会',
    'Summer concert',
    '7 月 6 日，乐团在学校会议中心举办专场，邀请上海交响乐团、上海音乐学院等机构的演奏家共同登台。',
    'On 6 July, players from the Shanghai Symphony Orchestra and Shanghai Conservatory of Music joined the students at the university’s Conference Center.',
    'summer',
    'concert0',
  ],
  [
    2026,
    '费城交响乐团大师课',
    'A Philadelphia Orchestra masterclass',
    '11 月，团员们演奏了比才《阿莱城姑娘》第一组曲的首乐章，与费城交响乐团的十位音乐家一起打磨合奏细节。',
    'In November, ten musicians of The Philadelphia Orchestra coached the students on the first movement of Bizet’s L’Arlésienne Suite No. 1.',
    'master',
    'master22',
  ],
]
export const terms = [
  [
    ['张敏健', 'Zhang Minjian', 11],
    ['陈柏臻', 'Chen Bozhen', 9],
    ['宋怡萱', 'Song Yixuan', 'song-yixuan.jpg'],
    ['赵天鸣', 'Zhao Tianming', 6],
  ],
  [
    ['杨力鸣', 'Yang Liming', 0],
    ['王晗霏', 'Wang Hanfei', 7],
    ['丁旭', 'Ding Xu', 14],
  ],
]
export const roles = [
  ['团长', 'President'],
  ['弦乐声部长', 'Head of Strings'],
  ['管乐声部长', 'Head of Winds'],
  ['打击乐声部长', 'Head of Percussion'],
]
export const sections = [
  {
    id: 'strings',
    seats: [10, 4, 4, 2],
    name: ['弦乐声部', 'Strings'],
    photo: '7095031',
    honor: [],
    text: [
      '从低音提琴的拨弦到小提琴的长弓，弦乐声部用弓速、力度和触弦位置调出不同的音色。《如歌的行板》中，听听独奏大提琴如何从弦乐的轻声伴奏里浮现。',
      'From a double bass pluck to a long violin stroke, bow speed, pressure and contact point shape the section’s sound. Listen for the solo cello rising above the quiet strings in Andante cantabile.',
    ],
    instruments: [
      ['小提琴', 'Violin'],
      ['中提琴', 'Viola'],
      ['大提琴', 'Cello'],
      ['低音提琴', 'Double bass'],
    ],
    names:
      '糯米团 小松果 奶油栗子 桃桃 绒绒 小满 叮当 橘子糖 豆花 奶盖 云朵 糖栗子 芋圆 椰椰 栗宝 可颂 小熊饼 萝卜糕 奶酪 月牙'.split(
        ' ',
      ),
    aliases:
      'Mochi Acorn Chestnut Peach Fluffy Grain Jingle Tangerine Tofu Foam Cloud Praline Taro Coco Hazel Croissant Teddy Daikon Brie Luna'.split(
        ' ',
      ),
  },
  {
    id: 'winds',
    seats: [3, 2, 3, 2, 3, 3, 3, 1],
    name: ['管乐声部', 'Winds'],
    photo: '7576935',
    honor: [],
    text: [
      '木管与铜管在呼吸间接力。双簧管的一句独白、长笛的一串跳音、圆号铺开的和声，都能改变整个乐队的色彩。试着在《木星》中跟随圆号追踪主题。',
      'Woodwinds and brass pass phrases from breath to breath. An oboe solo, staccato flutes or a broad horn chord can transform the whole orchestra. Follow the horns through Jupiter.',
    ],
    instruments: [
      ['长笛', 'Flute'],
      ['双簧管', 'Oboe'],
      ['单簧管', 'Clarinet'],
      ['巴松', 'Bassoon'],
      ['圆号', 'Horn'],
      ['小号', 'Trumpet'],
      ['长号', 'Trombone'],
      ['大号', 'Tuba'],
    ],
    names:
      '汽水 芝麻 糖豆 啵啵 奶糖 小笼包 咕噜 布丁 团子 抹茶 青柠 泡芙 贝果 棉花糖 多多 香草 米粒 橙汁 蘑菇 海盐'.split(
        ' ',
      ),
    aliases:
      'Soda Sesame Jellybean Bubbles Toffee Bao Gulu Pudding Dango Matcha Lime Puff Bagel Marshmallow Dodo Vanilla Rice OJ Shroom Salty'.split(
        ' ',
      ),
  },
  {
    id: 'percussion',
    seats: [1, 1, 1, 1, 1, 0],
    name: ['打击乐声部', 'Percussion'],
    photo: '12765353',
    honor: [],
    text: [
      '从定音鼓的低鸣到三角铁的一点亮色，打击乐手要在漫长的休止后准确入拍。听《斯拉夫舞曲第八号》时，留意重音怎样让同一段旋律跳出不同的步子。',
      'From the low roll of timpani to a flicker of triangle, percussionists count long rests to land a precise entrance. Listen to how shifting accents change the step of Slavonic Dance No. 8.',
    ],
    instruments: [
      ['定音鼓', 'Timpani'],
      ['小军鼓', 'Snare drum'],
      ['镲', 'Cymbals'],
      ['钟琴', 'Glockenspiel'],
      ['木琴', 'Xylophone'],
      ['三角铁', 'Triangle'],
    ],
    names: '咚咚 糖葫芦 蹦蹦 锅巴 小铃铛'.split(' '),
    aliases: 'Boom Hawthorn Bounce Crisp Bell'.split(' '),
  },
]
export const avatars = [11, 9, 1, 6, 0, 7, 14, 22, 24, 35, 13, 17, 18, 19]
// Each seat count corresponds to the instrument at the same index above.
export const members = sections.flatMap((section, group) => {
  const instruments = section.instruments.flatMap((instrument, index) =>
    Array(section.seats[index]).fill(instrument),
  )
  return section.names.map((name, index) => ({
    id: section.id + '-' + index,
    name: [name, section.aliases[index]],
    section,
    instrument: instruments[index],
    face: avatars[(index + 5 * group) % avatars.length],
  }))
})
export const tracks = [
  {
    name: ['第五交响曲', 'Symphony No. 5'],
    composer: ['贝多芬', 'Ludwig van Beethoven'],
    info: ['c 小调，作品 67', 'C minor, Op. 67'],
    artist: ['西蒙·辛德勒 / 富尔达交响乐团', 'Simon Schindler / Fulda Symphonic Orchestra'],
    bili: 'BV187411p71X',
    video: 'fuPrcnpIRx8',
    urls: ['s9|2/24', 's9|1/1d', 'ks15|d/d2', 's9|6/68'].map((v, i) => {
      const [s, p] = v.split('|')
      return (
        'https://' +
        s +
        '.imslp.org/files/imglnks/usimg/' +
        p +
        '/IMSLP' +
        (298641 + i) +
        '-PMLP01586-LvBeethoven_Symphony_No.5_mvt' +
        (i + 1) +
        '.ogg'
      )
    }),
    link: 'https://imslp.org/wiki/Symphony_No.5,_Op.67_(Beethoven,_Ludwig_van)',
  },
  {
    name: ['斯拉夫舞曲第八号', 'Slavonic Dance No. 8'],
    composer: ['德沃夏克', 'Antonín Dvořák'],
    info: ['g 小调，作品 46 之八', 'G minor, Op. 46 No. 8'],
    artist: ['卡拉扬 / 柏林爱乐乐团', 'Herbert von Karajan / Berliner Philharmoniker'],
    bili: 'BV1G6uozREGK',
    video: 'uLxY-_JEBh0',
  },
  {
    name: ['御风万里', 'Riding on the Wind'],
    composer: ['郭文景', 'Guo Wenjing'],
    info: ['管弦乐序曲', 'Orchestral overture'],
    artist: ['上海爱乐乐团', 'Shanghai Philharmonic Orchestra'],
    bili: 'BV1Z24y1Q7GU',
    video: 'VcA44AQBjjY',
  },
  {
    name: ['行星组曲 · 木星', 'The Planets · Jupiter'],
    composer: ['霍尔斯特', 'Gustav Holst'],
    info: ['欢乐使者，作品 32 之四', 'The Bringer of Jollity, Op. 32 No. 4'],
    artist: ['科林·戴维斯 / 伦敦交响乐团', 'Sir Colin Davis / London Symphony Orchestra'],
    bili: 'BV1BK4y1e7dw',
    video: '-SDucTqerIs',
  },
  {
    name: ['如歌的行板', 'Andante cantabile'],
    composer: ['柴可夫斯基', 'Pyotr Ilyich Tchaikovsky'],
    info: ['大提琴与弦乐队版', 'For solo cello and string orchestra'],
    artist: ['马友友 / 马泽尔 / 匹兹堡交响乐团', 'Yo-Yo Ma / Lorin Maazel / Pittsburgh Symphony Orchestra'],
    bili: 'BV18D4y1v752',
    video: 'KmnVnWaUWRE',
  },
]
Object.assign(tracks[1], {
  link: 'https://music.apple.com/us/album/8-slavonic-dances-op-46-b-83-no-8-in-g-minor/1843900217?i=1843900788&uo=4',
  urls: [
    'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/51/51/21/51512142-e743-ba7c-dd27-3b390e4fd0fc/mzaf_10889386104118405776.plus.aac.p.m4a',
  ],
  preview: true,
})
Object.assign(tracks[3], {
  link: 'https://music.apple.com/us/album/the-planets-op-32-iv-jupiter-the-bringer-of-jollity/1387028718?i=1387029944&uo=4',
  urls: [
    'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8a/91/c5/8a91c575-12bf-cc04-f002-85c305d5d9b8/mzaf_9912847752596175219.plus.aac.p.m4a',
  ],
  preview: true,
})
Object.assign(tracks[4], {
  link: 'https://music.apple.com/us/album/andante-cantabile-for-cello-solo-and-string-orchestra/159368810?i=159368895&uo=4',
  urls: [
    'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6f/1d/38/6f1d381e-c97d-bfe9-1406-cdd91de97218/mzaf_9658673786789889101.plus.aac.p.m4a',
  ],
  preview: true,
})
