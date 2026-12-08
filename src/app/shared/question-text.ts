import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { parseMarkedText } from '../data/subject-types';

/** Renders question text, underlining `{A:...}` parts with their option letter. */
@Component({
  selector: 'app-question-text',
  template: `@for (part of parts(); track $index) {@if (part.mark) {<span class="marked"><u>{{ part.text }}</u><sub>{{ part.mark }}</sub></span>} @else {<ng-container>{{ part.text }}</ng-container>}}`,
  styles: `
    :host { overflow-wrap: anywhere; }
    .marked { white-space: nowrap; }
    u { text-decoration-thickness: 2px; text-underline-offset: 4px; }
    sub { margin-inline-start: 2px; font-size: .7em; font-weight: 700; vertical-align: -0.35em; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionText {
  readonly text = input.required<string>();
  readonly parts = computed(() => parseMarkedText(this.text()));
}
