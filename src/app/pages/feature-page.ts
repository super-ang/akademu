import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_NAVIGATION } from '../layout/navigation';

@Component({
  selector: 'app-feature-page',
  imports: [RouterLink],
  template: `
    <header class="page-heading">
      <div><p class="eyebrow">{{ group() }}</p><h1>{{ pageTitle() }}</h1><p class="muted">{{ description() }}</p></div>
      <nav aria-label="Breadcrumb"><a routerLink="/">{{ homeLabel }}</a><span>/</span><span aria-current="page">{{ pageTitle() }}</span></nav>
    </header>
    <ng-content />
  `,
  host: { class: 'feature-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturePage {
  readonly homeLabel = HOME_NAVIGATION.label;
  readonly pageTitle = input.required<string>();
  readonly description = input.required<string>();
  readonly group = input<string>('COMPONENT');
}
