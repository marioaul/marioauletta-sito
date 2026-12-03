import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TROPHIES } from '../data/profile';

@Component({
  selector: 'app-trophies',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './trophies.scss',
  template: `
    <section class="win" id="trofei">
      <h2>Trofei</h2>
      <div class="trophies">
        @for (t of trophies; track t.title) {
          @if (t.url) {
            <a class="trophy big-t" [href]="t.url" target="_blank" rel="noopener">
              <div class="cup">{{ t.icon }}</div>
              <div>
                <b>{{ t.title }}</b
                ><small>{{ t.detail }}</small>
              </div>
            </a>
          } @else {
            <div class="trophy big-t">
              <div class="cup">{{ t.icon }}</div>
              <div>
                <b>{{ t.title }}</b
                ><small>{{ t.detail }}</small>
              </div>
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class Trophies {
  protected readonly trophies = TROPHIES;
}
