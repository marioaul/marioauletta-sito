import { TestBed } from '@angular/core/testing';
import { GameStore } from './game.store';

describe('GameStore', () => {
  beforeEach(() => localStorage.clear());

  const create = () => TestBed.inject(GameStore);

  it('parte dal titolo con il personaggio normale', () => {
    const store = create();
    expect(store.state()).toBe('title');
    expect(store.hero()).toBe('normale');
    expect(store.best()).toBe(0);
  });

  it('ricorda il personaggio scelto', () => {
    localStorage.setItem('mario-char', 'sportivo');
    expect(create().hero()).toBe('sportivo');
  });

  it('ignora un personaggio salvato che non esiste', () => {
    localStorage.setItem('mario-char', 'pirata');
    expect(create().hero()).toBe('normale');
  });

  it('salva il record solo se è più alto', () => {
    const store = create();
    expect(store.saveBest(500)).toBe(true);
    expect(store.saveBest(300)).toBe(false);
    expect(store.saveBest(500)).toBe(false);
    expect(store.best()).toBe(500);
    expect(localStorage.getItem('mario-best')).toBe('500');
  });

  it('ignora un record salvato non numerico', () => {
    localStorage.setItem('mario-best', 'abc');
    expect(create().best()).toBe(0);
  });

  it('salva lo stato dell’audio', () => {
    const store = create();
    store.toggleMute();
    expect(store.muted()).toBe(true);
    expect(localStorage.getItem('mario-muted')).toBe('1');
  });

  it('collect aggiunge le skill senza duplicati', () => {
    const store = create();
    store.collect('TS');
    store.collect('TS');
    store.collect('A');
    expect([...store.collected()]).toEqual(['TS', 'A']);
  });

  it('notify mostra un avviso che sparisce da solo', () => {
    vi.useFakeTimers();
    try {
      const store = create();
      store.notify('Skill', 'Doppio salto');
      expect(store.toast()).toEqual({ kind: 'Skill', text: 'Doppio salto' });
      vi.advanceTimersByTime(2500);
      expect(store.toast()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('say scrive il dialogo poco alla volta e hush lo chiude', () => {
    vi.useFakeTimers();
    try {
      const store = create();
      store.say({ who: 'MARIO', text: 'Ciao a tutti' });
      expect(store.typed()).toBe('');
      vi.advanceTimersByTime(500);
      expect(store.typed()).toBe('Ciao a tutti');
      store.hush();
      expect(store.line()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
