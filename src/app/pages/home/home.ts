import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SUBJECT_CATALOG } from '../../data/catalog';
import { Copy, localize } from '../../data/subject-types';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { describeAttempt, PracticeStore } from '../practice/practice-store';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon],
  templateUrl: './home.html',
  styleUrl: './home.css',
  host: { class: 'feature-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  readonly preferences = inject(LayoutPreferences);
  readonly subjects = SUBJECT_CATALOG;
  private readonly store = inject(PracticeStore);
  readonly statuses = computed(() => {
    const attempts = this.store.attempts();
    const text = this.preferences.text.bind(this.preferences);
    const statuses: Record<string, string> = {};
    for (const subject of this.subjects) {
      const attempt = attempts[subject.id];
      if (attempt) {
        statuses[subject.id] = describeAttempt(attempt, subject.questionCount, text);
      }
    }
    return statuses;
  });

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }
}
