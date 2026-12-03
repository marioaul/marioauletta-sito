import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../data/profile';
import { GameStore } from '../game/game.store';
import { HeroSprite } from '../shared/hero-sprite';

@Component({
  selector: 'app-character-sheet',
  imports: [HeroSprite],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './character-sheet.scss',
  template: `
    <section class="win" id="scheda">
      <h2>Scheda personaggio</h2>
      <div class="sheet">
        <figure class="portrait">
          <app-hero-sprite [hero]="store.hero()" label="Ritratto pixel di Mario" />
          <figcaption>P1</figcaption>
        </figure>
        <div>
          <h3>{{ p.name }}</h3>
          <div class="classpath">{{ p.classPath }}</div>
          <dl class="stats">
            @for (s of p.stats.slice(0, 3); track s.label) {
              <dt>{{ s.label }}</dt>
              <dd>{{ s.value }}</dd>
            }
            <dt>Abilità speciali</dt>
            <dd>
              <ul class="chips c-spec">
                @for (c of p.specialSkills; track c) {
                  <li>{{ c }}</li>
                }
              </ul>
            </dd>
            <dt>{{ p.stats[3].label }}</dt>
            <dd>{{ p.stats[3].value }}</dd>
            <dt>Abilità passive</dt>
            <dd>
              <ul class="chips c-pas">
                @for (c of p.passions; track c) {
                  <li>{{ c }}</li>
                }
              </ul>
            </dd>
            <dt>{{ p.stats[4].label }}</dt>
            <dd>{{ p.stats[4].value }}</dd>
          </dl>
          <div class="barlabel">
            <span>{{ p.xp.label }}</span
            ><span>{{ p.xp.until }}</span>
          </div>
          <div class="bar"><i [style.width.%]="p.xp.percent"></i></div>
          <div class="barlabel"><span>Voglia di nuove sfide</span><span>MAX</span></div>
          <div class="bar hp"><i style="right:2px"></i></div>
        </div>
      </div>
    </section>
  `,
})
export class CharacterSheet {
  protected readonly store = inject(GameStore);
  protected readonly p = PROFILE;
}
