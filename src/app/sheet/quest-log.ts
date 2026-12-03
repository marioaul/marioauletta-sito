import { ChangeDetectionStrategy, Component } from '@angular/core';
import { QUESTS } from '../data/profile';

@Component({
  selector: 'app-quest-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './quest-log.scss',
  template: `
    <section class="win" id="missioni">
      <h2>Diario delle missioni<small>Dalla più recente</small></h2>
      <ol class="quests">
        @for (q of quests; track q.title) {
          <li class="quest" [class.active]="q.active">
            <div class="chk">{{ q.active ? '!' : '✓' }}</div>
            <div>
              <span class="tag">{{ q.tag }}</span>
              <h3>{{ q.title }}</h3>
              @if (q.giver) {
                <div class="giver">{{ q.giver }}</div>
              }
              @if (q.text) {
                <p>{{ q.text }}</p>
              }
              @if (q.goals) {
                <ul class="obj">
                  @for (g of q.goals; track g) {
                    <li>{{ g }}</li>
                  }
                </ul>
              }
              @for (sq of q.subQuests ?? []; track sq.title) {
                <div class="subq">
                  <h4>{{ sq.title }}</h4>
                  <ul class="obj">
                    @for (g of sq.goals; track g) {
                      <li>{{ g }}</li>
                    }
                  </ul>
                </div>
              }
              @if (q.loot) {
                <div class="loot">{{ q.loot }}</div>
              }
            </div>
          </li>
        }
      </ol>
    </section>
  `,
})
export class QuestLog {
  protected readonly quests = QUESTS;
}
