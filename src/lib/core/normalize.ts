/**
 * Normalización de texto: convertir lo que escribe el jugador y las palabras
 * de la canción a una forma común para poder compararlas.
 */

/**
 * Genius mete a veces letras cirílicas o griegas que se ven idénticas a las
 * latinas (p. ej. 'е' U+0435 en "sеptiembre") para detectar copias. Las
 * cambiamos por su equivalente latino o la palabra no coincidiría nunca.
 */
const HOMOGLYPHS: Record<string, string> = {
  'а': 'a', 'α': 'a', 'А': 'A', 'Α': 'A',
  'е': 'e', 'ё': 'e', 'ε': 'e', 'Ё': 'E', 'Е': 'E', 'Ε': 'E',
  'і': 'i', 'и': 'i', 'ι': 'i', 'І': 'I', 'Ι': 'I',
  'о': 'o', 'ο': 'o', 'О': 'O', 'Ο': 'O',
  'у': 'u', 'υ': 'u', 'У': 'U',
  'р': 'p', 'Р': 'P',
  'с': 'c', 'С': 'C',
  'х': 'x', 'Х': 'X',
  'ј': 'j', 'Ј': 'J',
  'к': 'k', 'К': 'K',
  'м': 'm', 'М': 'M',
  'т': 't', 'Т': 'T',
  'в': 'b', 'В': 'B',
  'н': 'h', 'Н': 'H',
}
const HOMOGLYPH_REGEX = new RegExp(`[${Object.keys(HOMOGLYPHS).join('')}]`, 'g')

/** Caracteres invisibles (espacios de ancho cero, guion blando...) */
const INVISIBLE_REGEX = /[​-‍﻿­⁠᠎]/g

/** Quita caracteres invisibles y cambia homoglifos por letras latinas. */
export function fixHomoglyphs(text: string): string {
  return text
    .normalize('NFC')
    .replace(INVISIBLE_REGEX, '')
    .replace(HOMOGLYPH_REGEX, (ch) => HOMOGLYPHS[ch] ?? ch)
}

/**
 * Forma canónica de una palabra para compararla: minúsculas, sin tildes,
 * ñ → n y sin nada que no sea letra o número.
 *
 *   "¡Corazón!" → "corazon"     "Niño" → "nino"     "don't" → "dont"
 */
export function normalizeWord(word: string): string {
  return fixHomoglyphs(word)
    .toLowerCase()
    .normalize('NFD') // separa "ó" en "o" + tilde combinable...
    .replace(/[̀-ͯ]/g, '') // ...y aquí quitamos la tilde
    .replace(/[^a-z0-9]/g, '')
}

/** Junta letras repetidas seguidas: "yeahhh" → "yeah", "ooooh" → "oh". */
export function collapseRepeats(text: string): string {
  return text.replace(/(.)\1+/g, '$1')
}
