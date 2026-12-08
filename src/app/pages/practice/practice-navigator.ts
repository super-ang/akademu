import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { Copy, localize, Subject } from '../../data/subjects';
import { LayoutPreferences } from '../../layout/layout-preferences';

@Component({
  selector: 'app-practice-navigator',
  templateUrl: './practice-navigator.html',
  styleUrl: './practice-navigator.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeNavigator {
  readonly subject = input.required<Subject>();
  readonly answers = input.required<Readonly<Record<string, number>>>();
  readonly flagged = input.required<readonly string[]>();
  readonly currentIndex = input.required<number>();
  readonly select = output<number>();
  readonly preferences = inject(LayoutPreferences);

  readonly groups = computed(() => {
    const answers = this.answers();
    return this.subject().sections.map((section) => {
      const indices = this.subject().questions.flatMap((question, index) => (question.section === section.id ? [index] : []));
      const answered = indices.filter((index) => this.subject().questions[index].id in answers).length;
      return { section, indices, answered };
    });
  });
  /** Follows the open question's section, but the learner can browse another section's numbers. */
  readonly shownSection = linkedSignal(() => this.subject().questions[this.currentIndex()]?.section ?? '');
  readonly shownGroup = computed(() => this.groups().find((group) => group.section.id === this.shownSection()) ?? this.groups()[0]);

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  isAnswered(index: number): boolean {
    return this.subject().questions[index].id in this.answers();
  }

  isFlagged(index: number): boolean {
    return this.flagged().includes(this.subject().questions[index].id);
  }

  numberLabel(index: number): string {
    const parts = [this.preferences.text(`Soal ${index + 1}`, `Question ${index + 1}`)];
    parts.push(this.isAnswered(index)
      ? this.preferences.text('sudah dijawab', 'answered')
      : this.preferences.text('belum dijawab', 'not answered'));
    if (this.isFlagged(index)) {
      parts.push(this.preferences.text('ragu-ragu', 'flagged'));
    }
    return parts.join(', ');
  }
}
