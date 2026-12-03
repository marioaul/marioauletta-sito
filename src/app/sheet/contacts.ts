import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONTACTS } from '../data/profile';

@Component({
  selector: 'app-contacts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './contacts.scss',
  template: `
    <section class="win" id="contatti">
      <h2>
        Giocatore 2, unisciti<small>Per proposte di lavoro, collaborazioni o una partita</small>
      </h2>
      <div class="mp">
        @for (c of contacts; track c.kind) {
          <a
            [href]="c.url"
            [attr.target]="c.url.startsWith('http') ? '_blank' : null"
            rel="noopener"
          >
            <span>{{ c.kind }}</span><b>{{ c.label }}</b
            ><em>{{ c.note }}</em>
          </a>
        }
      </div>
    </section>
  `,
})
export class Contacts {
  protected readonly contacts = CONTACTS;
}
