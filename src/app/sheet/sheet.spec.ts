import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CONTACTS, INVENTORY, QUESTS, TROPHIES } from '../data/profile';
import { GameStore } from '../game/game.store';
import { Contacts } from './contacts';
import { Inventory } from './inventory';
import { QuestLog } from './quest-log';
import { Trophies } from './trophies';

async function render<T>(cmp: Type<T>): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(cmp);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('scheda personaggio', () => {
  it('l’inventario mostra un oggetto per ogni voce del profilo', async () => {
    const el = await render(Inventory);
    expect(el.querySelectorAll('.slot').length).toBe(INVENTORY.length);
  });

  it('le skill raccolte nel gioco si illuminano nell’inventario', async () => {
    TestBed.inject(GameStore).collect('RX');
    const fixture = TestBed.createComponent(Inventory);
    await fixture.whenStable();
    const lit = [...fixture.nativeElement.querySelectorAll('.slot.got')] as HTMLElement[];
    expect(lit.map((s) => s.querySelector('.nm')!.textContent)).toEqual(['RxJS']);
  });

  it('ogni skill del gioco ha il suo oggetto nell’inventario', () => {
    const glyphs = INVENTORY.map((i) => i.glyph.toUpperCase());
    for (const id of ['TS', 'C', 'RX', 'A']) expect(glyphs).toContain(id);
  });

  it('il diario elenca tutte le missioni e segna quella in corso', async () => {
    const el = await render(QuestLog);
    expect(el.querySelectorAll('.quest').length).toBe(QUESTS.length);
    expect(el.querySelectorAll('.quest.active').length).toBe(QUESTS.filter((q) => q.active).length);
  });

  it('i trofei con un link si aprono in una nuova scheda', async () => {
    const el = await render(Trophies);
    const links = el.querySelectorAll('a.trophy');
    expect(links.length).toBe(TROPHIES.filter((t) => t.url).length);
    links.forEach((a) => expect(a.getAttribute('target')).toBe('_blank'));
  });

  it('i contatti web si aprono in una nuova scheda, l’email no', async () => {
    const el = await render(Contacts);
    const links = [...el.querySelectorAll('a')];
    expect(links.length).toBe(CONTACTS.length);
    for (const a of links) {
      const href = a.getAttribute('href')!;
      expect(a.getAttribute('target')).toBe(href.startsWith('http') ? '_blank' : null);
    }
    expect(links.some((a) => a.getAttribute('href')!.startsWith('mailto:'))).toBe(true);
  });
});
