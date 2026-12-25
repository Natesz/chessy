// Pityu és Bob – az 5–9. pálya közös alapja: szívek, sebezhetetlenség, győzelem és vereség.
import { type GameInput, hud, type Level, type LevelState, Popup, rng } from '../patrik/types'

export abstract class Mini implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  protected t = 0
  protected hp = 3
  protected safe = 0
  protected popup = new Popup()
  protected r = rng(Date.now() & 0xffffff)

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    this.safe = Math.max(0, this.safe - dt)
    if (this.state === 'playing') this.step(dt, inp)
  }

  protected abstract step(dt: number, inp: GameInput): void
  abstract draw(ctx: CanvasRenderingContext2D): void

  /** Egy szív elvesztése. Igaz, ha tényleg fájt. */
  protected hurt(text: string, lost: string) {
    if (this.safe > 0 || this.state !== 'playing') return false
    this.hp--
    this.safe = 1.8
    this.popup.show(this.hp > 0 ? text : 'VÉGE!', '#fb923c', 0.7)
    if (this.hp <= 0) this.lose(lost)
    return true
  }

  protected lose(summary: string) {
    this.state = 'lost'
    this.summary = summary
  }

  protected win(stars: number, score: number, summary: string, text: string) {
    this.state = 'won'
    this.stars = stars
    this.score = Math.round(score)
    this.summary = summary
    this.popup.show(text, '#86efac', 2)
  }

  protected get blink() { return this.safe > 0 && Math.floor(this.t * 12) % 2 === 1 }
  protected hud(ctx: CanvasRenderingContext2D, items: string[], right?: string) {
    ctx.textAlign = 'left'
    hud(ctx, ['❤️'.repeat(Math.max(0, this.hp)) + '🖤'.repeat(3 - Math.max(0, this.hp)), ...items], right)
  }
}
