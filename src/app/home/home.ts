import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../data/profile';
import { Game } from '../game/game';
import { CharacterSheet } from '../sheet/character-sheet';
import { Contacts } from '../sheet/contacts';
import { Inventory } from '../sheet/inventory';
import { QuestLog } from '../sheet/quest-log';
import { Trophies } from '../sheet/trophies';

/** Pagina principale: il livello giocabile e sotto la scheda personaggio. */
@Component({
  selector: 'app-home',
  imports: [Game, CharacterSheet, QuestLog, Inventory, Trophies, Contacts],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <app-game />
      <div class="grid">
        <app-character-sheet />
        <app-quest-log />
        <app-inventory />
        <app-trophies />
        <app-contacts />
      </div>
    </div>
    <footer>ULTIMO SALVATAGGIO: {{ lastSave }}</footer>
  `,
})
export class Home {
  protected readonly lastSave = PROFILE.lastSave;
}
