// Eszter napja – ajándékszöveg, pályák, ranglista-riválisok.
import { TramLevel } from '../patrik/levelTram'
import type { DayGift, LevelInfo, Rival } from '../patrik/types'
import { KitchenLevel } from './levelKitchen'
import { TidyLevel } from './levelTidy'

export const ESZTER_GIFT: DayGift = {
  name: 'Eszter',
  title: 'ESZTER NAPJA',
  heroTitle: 'A NAP SZTÁRJA',
  from: 'Attila',
  signature: 'Nagy Attila',
  theme: 'rose',
  message: 'Boldog karácsonyt, Eszter! Ez a játék egy teljes napodról szól: biciklivel a suliba a falun át, logikai fejtörő a suliban, sütés otthon a konyhában, este pedig nagy rendrakás a szobádban. Szerezd meg mind a 12 csillagot!',
  finalText: 'Beértél biciklivel, megfejtetted a cicás fejtörőt, megsütötted a sütit, és még a szobád is ragyog. Nem semmi nap volt!',
}

export const ESZTER_LEVELS: LevelInfo[] = [
  {
    id: 'bicikli',
    time: '07:20',
    title: 'Biciklivel a suliba',
    intro: 'Mindjárt becsöngetnek! Tekerj végig a falun, és ha kétszer nekimész valaminek, elkésel. Röviden nyomva KICSIT ugratsz, hosszan tartva NAGYOT. A szénabálához nagy ugrás kell, a lelógó faág alatt csak kicsi, a fecske alatt pedig ne ugorj.',
    controls: 'Ugratás: ↑ / Space / UGRÁS gomb / koppintás – röviden kicsi, tartva nagy',
    lostText: 'Becsöngettek, elkéstél!',
    jump: true,
    create: () => new TramLevel('bike'),
  },
  {
    id: 'fejtoro',
    time: '10:00',
    title: 'Fejtörő a suliban',
    intro: 'Matekórán logikai feladvány jön: négy ház, négy cica, mindegyik mást eszik és iszik. Az állítások alapján tedd a megfelelő dolgokat az alsó négy téglalapba – mindegyikbe egy házat, egy cicát, egy gyümölcsöt és egy italt.',
    controls: 'Koppints egy elemre, majd egy téglalapra – vagy húzd oda. Ha kész, nyomd meg: LÁSSUK!',
    lostText: 'Most nem jött össze.',
    dom: 'logic',
  },
  {
    id: 'sutes',
    time: '15:00',
    title: 'Sütés otthon',
    intro: 'Vendégek jönnek, süss nekik valamit! Szedd össze a recept hozzávalóit és vidd a tálhoz, keverd össze, tedd a sütőbe, és vedd ki időben, mert odaég. Amíg sül, hozd a díszítést a díszítőpultra. Vigyázz: hagymát ne tegyél a sütibe (azt a kukába!), és Cirmi, a macska mindig láb alatt van.',
    controls: 'Mozgás: nyilak / WASD, vagy húzd az ujjad – a tárgyakat rálépéssel veszed fel (egyszerre kettőt)',
    lostText: 'Nem lett kész a süti, mire megjöttek a vendégek.',
    create: () => new KitchenLevel(),
  },
  {
    id: 'rendrakas',
    time: '18:30',
    title: 'Rendrakás a szobában',
    intro: 'Anya szerint ideje rendet rakni. Mindent vigyél a helyére: ruhát a szekrénybe, könyvet a polcra, plüsst az ágyra, sminket a tükrös asztalra, edényt ki a konyhába. Cirmi néha lever valamit, és a telefonodhoz ne nyúlj, mert beleragadsz!',
    controls: 'Mozgás: nyilak / WASD, vagy húzd az ujjad – rálépéssel veszel fel, a helyére érve lerakod',
    lostText: 'Túl sok minden maradt a földön.',
    create: () => new TidyLevel(),
  },
]

export const ESZTER_RIVALS: Rival[] = [
  { name: 'Attila 🎮', score: 3000, note: '' },
  { name: 'Anya 👩', score: 2400, note: '„a rendrakásban azért én vagyok a jobb”' },
  { name: 'Osztályfőnök 📐', score: 1800, note: '' },
  { name: 'Padtárs', score: 1400, note: '' },
  { name: 'Cirmi 🐱', score: 90, note: 'főleg aludt' },
]
