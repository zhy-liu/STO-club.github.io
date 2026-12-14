// Numeric IDs are shared by the database and the Pages preview. The second
// performance example already uses -8, so start new examples at -9.
export const plazaBoards = [6, 0, 1, 2, 3, 4, 5]
export const outingBoards = { food: 7, concerts: 8, walks: 9 }
export const foodTiers = [
  ['夯', 'GOAT'],
  ['顶级', 'Top tier'],
  ['人上人', 'Great'],
  ['NPC', 'NPC'],
  ['拉完了', 'Skip'],
]
export function foodTier(board, parent, tier) {
  if (board !== outingBoards.food || parent !== null) return null
  if (!foodTiers.some(([key]) => key === tier)) throw new Error('invalid')
  return tier
}
export const validBoard = (id) => plazaBoards.includes(id) || Object.values(outingBoards).includes(id)
export const sampleId = (board) => (board < 7 ? -board - 1 : -board - 2)
export const sampleReply = (board, parent) =>
  board !== outingBoards.food && (parent === sampleId(board) || (board === 6 && parent === -8))
