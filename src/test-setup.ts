/**
 * Setup comune dei test (jsdom).
 * jsdom non ha matchMedia e non disegna sui canvas: qui li sostituiamo con versioni finte,
 * così i componenti e il motore del gioco girano anche senza un browser vero.
 */

if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

/** Contesto 2D finto: ogni metodo non fa nulla, le proprietà si possono leggere e scrivere. */
function fakeContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const props: Record<string | symbol, unknown> = { canvas };
  return new Proxy(props, {
    get: (target, key) => (key in target ? target[key] : () => {}),
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
  return type === '2d' ? fakeContext(this) : null;
} as typeof HTMLCanvasElement.prototype.getContext;
