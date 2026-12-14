export const rehearsalPolicy = [
  '该入口仅用于需要独享排练室的排他性节目排练，日常练琴无需预约。',
  'Only reserve the room for programme rehearsals that need exclusive use. Everyday practice requires no booking.',
]
export const shanghaiDay = (date = Date.now()) => new Date(date + 8 * 3600000).toISOString().slice(0, 10)
export function bookingSlot({ day, from, to, program }, now = Date.now()) {
  if (
    typeof day !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    ![from, to].every((t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)) ||
    typeof program !== 'string' ||
    !program.trim() ||
    program.length > 80
  )
    throw new Error('invalid')
  const start = Date.parse(day + 'T' + from + ':00+08:00')
  if (!Number.isFinite(start) || shanghaiDay(start) !== day || start < now || from >= to)
    throw new Error('slot')
  return { day, from, to, program: program.trim() }
}
export function overlaps(a, b) {
  return a.day === b.day && a.from < b.to && a.to > b.from
}
