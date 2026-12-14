export const featuredDishes = [
  {
    tier: '夯',
    title: ['椒麻鸡拌面', 'Noodles with Sichuan pepper chicken'],
    place: ['丝路餐厅', 'Silk Road Dining Hall'],
  },
  {
    tier: '夯',
    title: ['山东杂粮煎饼', 'Shandong multigrain jianbing'],
    place: ['尚科餐厅一楼', 'Shangke Dining Hall · 1F'],
  },
  {
    tier: '拉完了',
    title: ['自选菜', 'Pick-your-own dishes'],
    place: ['尚科餐厅一楼', 'Shangke Dining Hall · 1F'],
  },
]

export const dinnerPicks = featuredDishes.filter((dish) => dish.tier === '夯')
export const cleanChoice = (text) => text.trim().replace(/\s+/gu, ' ')
export function duplicateChoice(options, text) {
  const key = (s) => s.normalize('NFKC').toLowerCase().replace(/\s+/gu, '')
  return options.some((o) => key(o) === key(text)) || dinnerPicks.some((d) => key(d.title[1]) === key(text))
}
