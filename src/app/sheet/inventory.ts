import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { INVENTORY, Item, RARITIES } from '../data/profile';
import { GameStore } from '../game/game.store';

@Component({
  selector: 'app-inventory',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './inventory.scss',
  template: `
    <section class="win" id="inventario">
      <h2>
        Inventario<small>{{ items.length }} oggetti equipaggiati, colorati per categoria</small>
      </h2>
      <div class="inv">
        @for (it of items; track it.name) {
          <div class="slot" [class]="'r-' + it.rarity" [class.got]="isCollected(it)" tabindex="0">
            <span class="glyph">{{ it.glyph }}</span><span class="nm">{{ it.name }}</span>
          </div>
        }
      </div>
      <div class="legend">
        @for (r of rarities; track r.id) {
          <span [class]="'r-' + r.id">{{ r.label }}</span>
        }
      </div>
    </section>
  `,
})
export class Inventory {
  private readonly store = inject(GameStore);
  protected readonly items = INVENTORY;
  protected readonly rarities = RARITIES;

  /** Le skill raccolte nel gioco si illuminano anche qui */
  protected isCollected(it: Item): boolean {
    return (this.store.collected() as ReadonlySet<string>).has(it.glyph.toUpperCase());
  }
}
