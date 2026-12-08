// Tündérsakk – személyes beállítások és választható kinézetek.

/** Az ajándékozott neve és a karácsonyi üzenet. */
export const FAIRY_GIFT = {
  name: 'Enikő',
  fullName: 'Nagy Enikő',
  from: 'Nagy Attila', // kézírásos aláírásként jelenik meg (FairySignature)
  message: 'Boldog karácsonyt! Ez a sakktábla csak a tiéd: díszítsd fel, öltöztesd fel, és oldd meg a varázsfeladványokat. Ha elakadsz, hívj, és együtt megfejtjük! 💖',
}

export interface FairySkin {
  id: string
  name: string
  emoji: string
}

export const FAIRY_SKINS: FairySkin[] = [
  { id: 'szivarvany', name: 'Szivárvány', emoji: '🌈' },
  { id: 'cukorka', name: 'Cukorka', emoji: '🍭' },
  { id: 'tenger', name: 'Tenger', emoji: '🐬' },
  { id: 'csillagos', name: 'Csillagos ég', emoji: '🌙' },
  { id: 'menta', name: 'Mentacukor', emoji: '🍃' },
  { id: 'sziv', name: 'Szívecskék', emoji: '💕' },
  { id: 'klasszikus', name: 'Klasszikus', emoji: '♟️' },
]

export const FAIRY_THEMES: FairySkin[] = [
  { id: 'tunder', name: 'Tündér', emoji: '🧚' },
  { id: 'jeg', name: 'Jégvarázs', emoji: '❄️' },
  { id: 'mez', name: 'Mézeskalács', emoji: '🍯' },
  { id: 'edes', name: 'Édességbolt', emoji: '🧁' },
  { id: 'allat', name: 'Állatkert', emoji: '🦁' },
]

export const FAIRY_STICKERS = ['⭐', '💖', '🌸', '🦋', '🍭', '🌈', '🐱', '🍓', '👑', '🎀', '❄️', '🎄']

export const FAIRY_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** „Unikornisok a sarokban”: a lovak és a bástyák helyet cserélnek (a családi legenda szerint így szép). */
export const FAIRY_CORNER_UNICORNS_FEN = 'nrbqkbrn/pppppppp/8/8/8/8/PPPPPPPP/NRBQKBRN w - - 0 1'

/** Kis, böngészőben tárolt állapot (localStorage) egyszerű olvasása/írása. */
export function fairyLoad<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(`fairy:${key}`)
    return raw ? (JSON.parse(raw) as T) : fallback
  }
  catch {
    return fallback
  }
}

export function fairySave(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(`fairy:${key}`, JSON.stringify(value))
  }
  catch { /* tele a tároló – nem baj */ }
}
