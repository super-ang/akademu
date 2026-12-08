import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Copy, findSubject, localize, OPTION_LETTERS } from '../../data/subjects';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { QuestionText } from '../../shared/question-text';
import { StageSteps } from '../../shared/stage-steps';
import { FeaturePage } from '../feature-page';
import { describeAttempt, PracticeStore } from '../practice/practice-store';

@Component({
  selector: 'app-learn',
  imports: [FeaturePage, StageSteps, QuestionText, RouterLink, Icon],
  templateUrl: './learn.html',
  styleUrl: './learn.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Learn {
  readonly preferences = inject(LayoutPreferences);
  readonly letters = OPTION_LETTERS;
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PracticeStore);
  private readonly document = inject(DOCUMENT);
  private readonly subjectId = toSignal(this.route.paramMap.pipe(map((params) => params.get('subjectId'))), {
    initialValue: this.route.snapshot.paramMap.get('subjectId'),
  });
  readonly subject = computed(() => findSubject(this.subjectId()));
  readonly attemptStatus = computed(() => {
    const subject = this.subject();
    const attempt = subject ? this.store.attempts()[subject.id] : undefined;
    if (!subject || !attempt) {
      return null;
    }
    return {
      submitted: attempt.submitted !== null,
      text: describeAttempt(attempt, subject.questionCount, this.preferences.text.bind(this.preferences)),
    };
  });

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  jumpTo(id: string): void {
    const target = this.document.getElementById(id);
    if (!target) {
      throw new Error(`Missing lesson section "${id}".`);
    }
    target.scrollIntoView({ block: 'start' });
    target.focus({ preventScroll: true });
  }
}
