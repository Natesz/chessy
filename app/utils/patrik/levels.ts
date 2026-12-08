// Patrik napja – ajándékszöveg és a pályák sorrendje.
import { KeeperLevel } from './levelKeeper'
import { KendeLevel } from './levelKende'
import { PongLevel } from './levelPong'
import { TramLevel } from './levelTram'
import type { LevelInfo } from './types'

export const PATRIK_GIFT = {
  name: 'Patrik',
  brother: 'Kende',
  from: 'Attila',
  message: 'Boldog karácsonyt, Patrik! Ez a játék rólad szól: egy teljes nap villamossal, kapuval, Kendével és egy esti pingpongcsatával apa ellen. Szerezd meg mind a 12 csillagot!',
}

export const PATRIK_LEVELS: LevelInfo[] = [
  {
    id: 'villamos',
    time: '07:42',
    title: 'Elérni a villamost',
    intro: 'Kicsit elaludtál. 25 másodperc múlva indul a villamos – fuss a megállóig, és ugord át, ami az utadba kerül! A galamb alatt viszont NE ugorj.',
    controls: 'Ugrás: ↑ / Space / koppintás · Sprint: → · Lassítás: ←',
    lostText: 'Lekésted a villamost!',
    create: () => new TramLevel(),
  },
  {
    id: 'kapus',
    time: '10:15',
    title: 'Tesióra: te vagy a kapus',
    intro: '12 lövés jön, legalább 7-et meg kell fognod. A magas lövésekre ugorj, a laposakra maradj lent. A végén csavart lövések is jönnek!',
    controls: 'Mozgás: ← → · Ugrás: ↑ / Space / koppintás',
    lostText: 'Túl sok gól ment be.',
    create: () => new KeeperLevel(),
  },
  {
    id: 'kende',
    time: '15:30',
    title: 'Vigyázz Kendére!',
    intro: 'Anya elugrott a boltba, 60 másodpercig te vigyázol Kendére. Mászik mindenfelé és mindenhova odakakil. Kapd el, mielőtt a lépcsőhöz vagy a konnektorhoz ér, és takaríts fel utána!',
    controls: 'Mozgás: nyilak / WASD, vagy húzd az ujjad a szobában',
    lostText: 'Kende háromszor is a veszélyzónába mászott.',
    create: () => new KendeLevel(),
  },
  {
    id: 'pingpong',
    time: '19:00',
    title: 'Pingpong apával a parkban',
    intro: 'Este kimentek a parkba. Apa azt mondja, ő a családi bajnok. Bizonyítsd be, hogy nem! 7 pontig megy a meccs. Ha az ütő szélével ütöd meg a labdát, élesebb szögben megy vissza.',
    controls: 'Ütő: ↑ ↓ / W S, vagy húzd az ujjad fel-le',
    lostText: 'Apa nyerte ezt a meccset.',
    create: () => new PongLevel(),
  },
]
