/** Il codice segreto, confrontato con `KeyboardEvent.key` (le lettere senza badare alle maiuscole). */
export const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

/**
 * Riconosce il codice segreto tenendo gli ultimi tasti premuti: così un tasto in più
 * (per esempio tre ↑ invece di due) non fa ripartire la sequenza da capo.
 */
export class KonamiTracker {
  private recent: string[] = [];

  /** Registra un tasto; restituisce true quando la sequenza è appena stata completata. */
  press(key: string): boolean {
    this.recent.push(key.length === 1 ? key.toLowerCase() : key);
    if (this.recent.length > KONAMI_CODE.length) this.recent.shift();
    const done =
      this.recent.length === KONAMI_CODE.length &&
      this.recent.every((k, i) => k === KONAMI_CODE[i]);
    if (done) this.recent = [];
    return done;
  }
}
