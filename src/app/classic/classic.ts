import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';

interface GuillocheOpts {
  cx: number;
  cy: number;
  r: number;
  rings: number;
  p: number;
  q: number;
  alpha: number;
  lw: number;
  waves?: number;
}

/** Versione classica del profilo: tessera fronte/retro con guilloche, olografico e QR. */
@Component({
  selector: 'app-classic',
  imports: [RouterLink],
  templateUrl: './classic.html',
  styleUrl: './classic.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:resize)': 'redraw()',
    '(window:pointermove)': 'onPointer($event)',
  },
})
export class Classic {
  protected readonly back = signal(false);
  protected readonly hue = signal('0deg');
  protected readonly qr = signal<string | null>(null);
  protected readonly profileUrl = location.origin + '/';

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly heroBg = viewChild.required<ElementRef<HTMLCanvasElement>>('heroBg');
  private readonly reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private resizeTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      this.drawAll();
      void document.fonts?.ready.then(() => this.drawAll());
      const dark = matchMedia('(prefers-color-scheme: dark)');
      const onScheme = () => this.drawAll();
      dark.addEventListener('change', onScheme);
      this.destroyRef.onDestroy(() => dark.removeEventListener('change', onScheme));

      void QRCode.toDataURL(this.profileUrl, {
        width: 256,
        margin: 0,
        errorCorrectionLevel: 'M',
        color: { dark: '#13211c', light: '#ffffff' },
      })
        .then((url) => this.qr.set(url))
        .catch(() => this.qr.set(null));

      this.enableCopyButtons();
    });
  }

  private readonly destroyRef = inject(DestroyRef);

  protected toggle(): void {
    this.back.update((b) => !b);
  }

  protected redraw(): void {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => this.drawAll(), 120);
  }

  /** L'olografico cambia colore seguendo il puntatore */
  protected onPointer(e: PointerEvent): void {
    if (this.reduce) return;
    this.hue.set(
      Math.round((e.clientX / innerWidth) * 360 + (e.clientY / innerHeight) * 120) + 'deg',
    );
  }

  private drawAll(): void {
    const root = this.host.nativeElement;
    root.querySelectorAll<HTMLCanvasElement>('canvas.g').forEach((cv) => {
      const second = cv.dataset['seed'] === '2';
      this.guilloche(
        cv,
        '#2f6b5a',
        second
          ? { cx: 0.18, cy: 0.5, r: 0.36, rings: 26, p: 12, q: 5, alpha: 0.33, lw: 0.45, waves: 10 }
          : {
              cx: 0.86,
              cy: 0.78,
              r: 0.42,
              rings: 30,
              p: 14,
              q: 6,
              alpha: 0.3,
              lw: 0.45,
              waves: 12,
            },
      );
    });
    const color = getComputedStyle(root).getPropertyValue('--guilloche').trim() || '#2f6b5a';
    this.guilloche(this.heroBg().nativeElement, color, {
      cx: 0.5,
      cy: 0.5,
      r: 0.5,
      rings: 44,
      p: 18,
      q: 7,
      alpha: 0.9,
      lw: 0.7,
    });
  }

  /** Rosette di curve sovrapposte, come nella stampa di sicurezza */
  private guilloche(cv: HTMLCanvasElement, color: string, o: GuillocheOpts): void {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w || !h) return;
    cv.width = w * dpr;
    cv.height = h * dpr;
    const c = cv.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.strokeStyle = color;
    c.lineWidth = o.lw;
    c.globalAlpha = o.alpha;
    const cx = w * o.cx,
      cy = h * o.cy,
      R = Math.max(w, h) * o.r;
    for (let k = 0; k < o.rings; k++) {
      const base = R * (0.42 + k * (0.58 / o.rings));
      c.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.002; t += 0.004) {
        const rr =
          base +
          base * 0.11 * Math.sin(o.p * t + k * 0.32) +
          base * 0.04 * Math.cos(o.q * t - k * 0.5);
        const x = cx + rr * Math.cos(t),
          y = cy + rr * Math.sin(t);
        if (t === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    if (o.waves) {
      c.globalAlpha = o.alpha * 0.7;
      for (let j = 0; j < o.waves; j++) {
        const y0 = h * (0.12 + (j * 0.76) / o.waves);
        c.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const y =
            y0 +
            Math.sin((x / w) * Math.PI * 6 + j * 0.45) * h * 0.035 +
            Math.sin((x / w) * Math.PI * 17 + j) * h * 0.008;
          if (x === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
    }
  }

  /** Pulsanti "Copia" accanto ai contatti */
  private enableCopyButtons(): void {
    this.host.nativeElement.querySelectorAll<HTMLElement>('.contact-list > div').forEach((row) => {
      const btn = row.querySelector<HTMLButtonElement>('.copy');
      const val = row.querySelector('dd');
      if (!btn || !val || val.classList.contains('todo')) return;
      btn.disabled = false;
      btn.addEventListener('click', () => {
        const text = btn.dataset['copy'] || val.textContent?.trim() || '';
        // navigator.clipboard esiste solo su HTTPS e localhost
        const write = navigator.clipboard
          ? navigator.clipboard.writeText(text)
          : Promise.reject(new Error('clipboard non disponibile'));
        write.then(
          () => {
            btn.textContent = 'Copiato';
            setTimeout(() => (btn.textContent = 'Copia'), 1600);
          },
          () => {
            btn.textContent = 'Copia a mano';
          },
        );
      });
    });
  }
}
