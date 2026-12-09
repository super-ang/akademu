import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { questionPoints, questionStatus, scoreAnswers, sectionOf } from '../../data/scoring';
import { Copy, localize, OPTION_LETTERS, Subject } from '../../data/subjects';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { QuestionText } from '../../shared/question-text';
import { formatDuration } from './format-duration';
import { Attempt } from './practice-store';

@Component({
  selector: 'app-practice-result',
  imports: [RouterLink, Icon, QuestionText],
  templateUrl: './practice-result.html',
  styleUrl: './practice-result.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeResult {
  readonly subject = input.required<Subject>();
  readonly attempt = input.required<Attempt>();
  readonly restart = output<void>();
  readonly resultTitle = input<string | null>(null);
  readonly restartLabel = input<string | null>(null);
  readonly lessonLink = input<string | readonly (string | number)[] | null>(null);
  readonly lessonLabel = input<string | null>(null);
  readonly preferences = inject(LayoutPreferences);
  readonly letters = OPTION_LETTERS;
  readonly statusFilter = signal<'all' | 'review'>('all');
  readonly sectionFilter = signal<string>('all');
  readonly resolvedLessonLink = computed(
    () => this.lessonLink() ?? ['/materi', this.subject().id],
  );

  readonly score = computed(() => scoreAnswers(this.subject(), this.attempt().answers));
  /** True when every point equals one correct answer, so the score reads as "correct answers". */
  readonly pointsAreCount = computed(() =>
    this.subject().sections.every((section) => section.scoring === 'single' && section.pointsPerCorrect === 1));
  readonly timeUsed = computed(() => {
    const attempt = this.attempt();
    const submittedAt = attempt.submitted?.at ?? attempt.startedAt;
    const limit = this.subject().durationMinutes * 60;
    return formatDuration(Math.min(limit, Math.floor((submittedAt - attempt.startedAt) / 1000)), this.subject().durationMinutes >= 60);
  });
  readonly reviewItems = computed(() => {
    const subject = this.subject();
    const answers = this.attempt().answers;
    return subject.questions.map((question, index) => {
      const section = sectionOf(subject, question);
      const chosen = answers[question.id];
      return {
        question,
        section,
        index,
        chosen,
        status: questionStatus(section, question, chosen),
        points: questionPoints(section, question, chosen),
      };
    });
  });
  readonly visibleReview = computed(() => this.reviewItems().filter((item) =>
    (this.sectionFilter() === 'all' || item.section.id === this.sectionFilter())
    && (this.statusFilter() === 'all' || item.status !== 'correct')));

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }
}
