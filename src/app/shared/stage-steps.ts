import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../layout/icon';
import { LayoutPreferences } from '../layout/layout-preferences';
import type { SubjectInfo } from '../data/subject-types';

@Component({
  selector: 'app-stage-steps',
  imports: [RouterLink, Icon],
  templateUrl: './stage-steps.html',
  styleUrl: './stage-steps.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageSteps {
  readonly subject = input.required<SubjectInfo>();
  readonly current = input.required<'learn' | 'practice'>();
  readonly preferences = inject(LayoutPreferences);
}
