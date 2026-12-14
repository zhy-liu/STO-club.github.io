export const composers = [
  { id: 87, name: '巴赫', en: 'Johann Sebastian Bach', dates: '1685–1750', era: 0 },
  { id: 67, name: '亨德尔', en: 'George Frideric Handel', dates: '1685–1759', era: 0 },
  { id: 98, name: '维瓦尔第', en: 'Antonio Vivaldi', dates: '1678–1741', era: 0 },
  { id: 139, name: '科雷利', en: 'Arcangelo Corelli', dates: '1653–1713', era: 0 },
  { id: 199, name: '珀塞尔', en: 'Henry Purcell', dates: '1659–1695', era: 0 },
  { id: 83, name: '泰勒曼', en: 'Georg Philipp Telemann', dates: '1681–1767', era: 0 },
  { id: 178, name: '拉莫', en: 'Jean-Philippe Rameau', dates: '1683–1764', era: 0 },
  { id: 97, name: '斯卡拉蒂', en: 'Domenico Scarlatti', dates: '1685–1757', era: 0 },
  { id: 208, name: '海顿', en: 'Franz Joseph Haydn', dates: '1732–1809', era: 1 },
  { id: 196, name: '莫扎特', en: 'Wolfgang Amadeus Mozart', dates: '1756–1791', era: 1 },
  { id: 145, name: '贝多芬', en: 'Ludwig van Beethoven', dates: '1770–1827', era: 1 },
  { id: 92, name: '格鲁克', en: 'Christoph Willibald von Gluck', dates: '1714–1787', era: 1 },
  { id: 192, name: 'C.P.E.巴赫', en: 'Carl Philipp Emanuel Bach', dates: '1714–1788', era: 1 },
  { id: 66, name: '博凯里尼', en: 'Luigi Boccherini', dates: '1743–1805', era: 1 },
  { id: 109, name: 'J.C.巴赫', en: 'Johann Christian Bach', dates: '1735–1782', era: 1 },
  { id: 143, name: '萨列里', en: 'Antonio Salieri', dates: '1750–1825', era: 1 },
  { id: 183, name: '舒伯特', en: 'Franz Schubert', dates: '1797–1828', era: 2 },
  { id: 152, name: '肖邦', en: 'Frédéric Chopin', dates: '1810–1849', era: 2 },
  { id: 197, name: '李斯特', en: 'Franz Liszt', dates: '1811–1886', era: 2 },
  { id: 147, name: '门德尔松', en: 'Felix Mendelssohn', dates: '1809–1847', era: 2 },
  { id: 129, name: '舒曼', en: 'Robert Schumann', dates: '1810–1856', era: 2 },
  { id: 175, name: '柏辽兹', en: 'Hector Berlioz', dates: '1803–1869', era: 2 },
  { id: 80, name: '勃拉姆斯', en: 'Johannes Brahms', dates: '1833–1897', era: 2 },
  { id: 138, name: '瓦格纳', en: 'Richard Wagner', dates: '1813–1883', era: 2 },
  { id: 35, name: '威尔第', en: 'Giuseppe Verdi', dates: '1813–1901', era: 2 },
  { id: 79, name: '柴可夫斯基', en: 'Pyotr Ilyich Tchaikovsky', dates: '1840–1893', era: 2 },
  { id: 189, name: '德沃夏克', en: 'Antonín Dvořák', dates: '1841–1904', era: 2 },
  { id: 162, name: '格里格', en: 'Edvard Grieg', dates: '1843–1907', era: 2 },
  { id: 45, name: '圣-桑', en: 'Camille Saint-Saëns', dates: '1835–1921', era: 2 },
  { id: 68, name: '比才', en: 'Georges Bizet', dates: '1838–1875', era: 2 },
  { id: 165, name: '小约翰·施特劳斯', en: 'Johann Strauss Jr', dates: '1825–1899', era: 2 },
  { id: 2, name: '布鲁克纳', en: 'Anton Bruckner', dates: '1824–1896', era: 2 },
]

// The first two entries are on screen. The rest are challengers in their original draw order.
export function advanceDuel(queue, winner) {
  if (queue.length < 2 || (winner !== queue[0] && winner !== queue[1])) return queue
  return [winner, ...queue.slice(2)]
}
