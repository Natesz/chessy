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
  message: 'Boldog karácsonyt, Patrik! Ez a játék rólad szól: egy teljes nap villamossal, kapuval, Kendével és egy esti pingpongcsatával a fater ellen. Szerezd meg mind a 12 csillagot!',
}

export const PATRIK_LEVELS: LevelInfo[] = [
  {
    id: 'villamos',
    time: '07:42',
    title: 'Elérni a villamost',
    intro: 'Kicsit elaludtál, a villamos mindjárt indul! Ha kétszer nekimész valaminek, lekésed. Röviden nyomva KICSIT ugrasz, hosszan tartva NAGYOT. A magas korláthoz nagy ugrás kell, az állvány alatt (fölötte deszka!) csak kicsi, a galamb alatt pedig ne ugorj.',
    controls: 'Ugrás: ↑ / Space / UGRÁS gomb / koppintás – röviden kicsi, tartva nagy',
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
    intro: 'Anya elugrott a boltba, 60 másodpercig te vigyázol Kendére. Mászik mindenfelé, egyre gyorsabban, és mindenhova odakakil. Kapd el, mielőtt a lépcsőhöz ér! A kakit csak felmosóval tudod feltakarítani (az asztalon és a sarokban van, 4 kakira elég) – ha anélkül lépsz bele, leragadsz.',
    controls: 'Mozgás: nyilak / WASD, vagy húzd az ujjad a szobában',
    lostText: 'Kende háromszor is a lépcsőhöz mászott.',
    create: () => new KendeLevel(),
  },
  {
    id: 'pingpong',
    time: '19:00',
    title: 'Pingpong a faterral a parkban',
    intro: 'Este kimentek a parkba. A fater azt mondja, ő a családi bajnok. Bizonyítsd be, hogy nem! 7 pontig megy a meccs. Ha az ütő szélével ütöd meg a labdát, élesebb szögben megy vissza.',
    controls: 'Ütő: ↑ ↓ / W S, vagy húzd az ujjad fel-le',
    lostText: 'A fater nyerte ezt a meccset.',
    create: () => new PongLevel(),
  },
]
