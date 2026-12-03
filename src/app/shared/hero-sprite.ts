import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { HeroId, Pose, drawHero } from '../game/engine/characters';

/**
 * Personaggio pixel disegnato su un canvas 20x26 (lo sprite è 16x24, il margine serve
 * per le braccia alzate). Con `waving` saluta alternando due pose.
 */
@Component({
  selector: 'app-hero-sprite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #cv width="20" height="26" [attr.aria-label]="label()" role="img"></canvas>`,
  styles: `
    :host {
      display: block;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      image-rendering: pixelated;
    }
  `,
})
export class HeroSprite implements OnDestroy {
  readonly hero = input.required<HeroId>();
  readonly waving = input(false);
  readonly label = input('');

  private readonly cv = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
  private readonly tick = signal(0);
  private readonly timer = setInterval(() => this.tick.update((t) => t + 1), 270);
  private readonly reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    effect(() => {
      const ctx = this.cv().nativeElement.getContext('2d');
      if (!ctx) return;
      const odd = this.tick() % 2 === 1;
      const pose: Pose = this.waving() ? (this.reduce || !odd ? 'wave1' : 'wave2') : 'idle';
      ctx.clearRect(0, 0, 20, 26);
      drawHero(ctx, this.hero(), pose, 2, 1);
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
