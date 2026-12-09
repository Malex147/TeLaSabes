/**
 * Expresiones vocales ("oh", "yeah", "na na na", "mmm"...).
 *
 * Se agrupan en familias para que, en modo flexible, escribir "yeah" valga
 * también para "yeahhh" o "yea", y "oh" para "ohhh" o "woah".
 */
import { collapseRepeats, normalizeWord } from './normalize'

interface VocalFamilyRule {
  roots: Set<string>
  regex: RegExp
}

const FAMILIES = {
  yeah: { roots: new Set(['ye', 'yea', 'yeah', 'yeh', 'ie', 'ia', 'yah']), regex: /^(y+e+a*h*|y+a+h*)$/ },
  oh: {
    roots: new Set(['uh', 'oh', 'ah', 'eh', 'uoh', 'woah', 'whoa', 'uo', 'oa', 'au', 'uhuh', 'ohoh', 'ahah']),
    regex: /^([uoaeh]+h*|w?h?[oau]+h*|(uh)+|(oh)+|(ah)+)$/,
  },
  na: { roots: new Set(['na', 'nana', 'nanana', 'nah']), regex: /^(n+a+h*)+$/ },
  la: { roots: new Set(['la', 'lala', 'lalala', 'lah']), regex: /^(l+a+h*)+$/ },
  da: {
    roots: new Set(['da', 'dada', 'pa', 'papa', 'ba', 'baba', 'sha', 'shala', 'shalala']),
    regex: /^((d+a+)|(p+a+)|(b+a+)|(s+h+a+(l+a+)*))+$/,
  },
  mmm: { roots: new Set(['mm', 'mmm', 'hm', 'hmm', 'mhm', 'mmhmm']), regex: /^[mh]+m+$/ },
  hey: { roots: new Set(['hey', 'ey', 'ay', 'hei', 'ei']), regex: /^(h?e+[yi]+|a+y+)$/ },
} satisfies Record<string, VocalFamilyRule>

export type VocalFamily = keyof typeof FAMILIES

/**
 * Palabras reales que encajarían en alguna familia pero no son expresiones
 * ("la", "ha", "he", "hay"...). Sin esta lista, "la" contaría como "la la la".
 */
const REAL_WORDS = new Set([
  'el',
  'la',
  'lo',
  'le',
  'al',
  'ha',
  'he',
  'es',
  'un',
  'no',
  'ni',
  'si',
  'mi',
  'tu',
  'su',
  'ya',
  'yo',
  'va',
  've',
  'vi',
  'fe',
  'se',
  'te',
  'me',
  'de',
  'en',
  'con',
  'por',
  'sin',
  'mar',
  'sol',
  'hoy',
  'hay',
  'muy',
  'mas',
  'paz',
  'voz',
  'luz',
  'dos',
  'las',
  'los',
  'del',
  'pan',
  'van',
  'dan',
  'tan',
  'san',
  'mal',
  'sal',
  'tal',
  'cal',
  'dar',
  'par',
  'ver',
  'ser',
  'be',
  'we',
  'do',
  'to',
  'so',
  'go',
  'on',
  'in',
  'at',
  'is',
  'it',
  'or',
])

/** Devuelve la familia vocal de una palabra, o null si es una palabra normal. */
export function detectVocalFamily(word: string): VocalFamily | null {
  const norm = normalizeWord(word)
  if (norm.length < 2 || REAL_WORDS.has(norm)) return null

  const collapsed = collapseRepeats(norm)
  for (const [family, rule] of Object.entries(FAMILIES) as [VocalFamily, VocalFamilyRule][]) {
    if (rule.roots.has(norm) || rule.roots.has(collapsed) || rule.regex.test(norm)) {
      return family
    }
  }
  return null
}
