import { members } from './data.js'

export const gameTitles = {
  pool: ['台球室', 'Pool'],
  poker: ['扑克室', 'Five-card draw'],
  texas: ['德州扑克', 'Texas hold’em'],
  landlord: ['斗地主', 'Dou Dizhu'],
  truth: ['真心话大冒险', 'Truth or dare'],
  dinner: ['是啊 吃什么', 'What’s for dinner?'],
  duel: ['古典音乐二选一', 'Composer showdown'],
  quiz: ['你是哪位古典作曲家？', 'Which composer are you?'],
}

// Fixed demo scores keyed by roster ID. No test login or actual game results are used.
const scores = {
  pool: {
    'winds-7': 986,
    'strings-0': 952,
    'percussion-0': 917,
    'strings-7': 872,
    'winds-12': 831,
    'strings-4': 795,
  },
  poker: {
    'strings-12': 1320,
    'winds-3': 1480,
    'winds-0': 1190,
    'percussion-3': 1375,
    'strings-6': 1260,
    'winds-18': 1110,
  },
  texas: {
    'strings-9': 2560,
    'winds-13': 2390,
    'percussion-4': 2250,
    'winds-5': 2040,
    'strings-3': 2180,
    'winds-11': 1970,
  },
  landlord: {
    'percussion-1': 1896,
    'winds-8': 1762,
    'strings-5': 1808,
    'strings-1': 1684,
    'winds-2': 1590,
    'strings-10': 1566,
  },
  truth: {
    'strings-4': 168,
    'winds-16': 201,
    'strings-13': 224,
    'percussion-2': 193,
    'winds-10': 185,
    'winds-19': 155,
  },
  dinner: {
    'winds-19': 156,
    'strings-8': 141,
    'strings-15': 134,
    'winds-9': 128,
    'percussion-3': 119,
    'winds-15': 109,
  },
  duel: {
    'strings-10': 342,
    'winds-15': 318,
    'strings-19': 306,
    'percussion-2': 284,
    'winds-4': 269,
    'strings-11': 251,
  },
  quiz: {
    'winds-11': 248,
    'percussion-0': 229,
    'strings-18': 213,
    'winds-17': 196,
    'strings-14': 188,
    'winds-5': 176,
  },
}

export function topFive(kind) {
  return members
    .filter((member) => Number.isFinite(scores[kind]?.[member.id]))
    .map((member) => ({ member, score: scores[kind][member.id] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
}
