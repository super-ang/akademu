import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { LayoutPreferences } from '../layout-preferences';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './footer.css',
})
export class Footer {
  readonly year = new Date().getFullYear();
  readonly preferences = inject(LayoutPreferences);
}
