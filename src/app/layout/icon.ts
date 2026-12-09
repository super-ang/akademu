import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const ICON_PATHS = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm5 12 4 4L19 6',
  lock: 'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  'eye-off':
    'm3 3 18 18M10 5.2a11 11 0 0 1 2-.2c6.5 0 10 7 10 7a19 19 0 0 1-3 4M6 6C3.3 8.3 2 12 2 12s3.5 7 10 7a11 11 0 0 0 5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
  settings:
    'M10 1h4v3l2 1 2-2 3 3-2 2 1 2h3v4h-3l-1 2 2 2-3 3-2-2-2 1v3h-4v-3l-2-1-2 2-3-3 2-2-1-2H1v-4h3l1-2-2-2 3-3 2 2 2-1V1Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calendar: 'M4 5h16v16H4zM8 3v4M16 3v4M4 11h16M8 15h2M14 15h2',
  email: 'M3 5h18v14H3zM3 5l9 7 9-7',
  chat: 'M21 11a9 9 0 0 1-9 9H4l-2 2V11a9 9 0 0 1 19 0M7 10h10M7 14h6',
  kanban: 'M3 4h18v16H3zM9 4v16M15 4v16M5 8h2M11 8h2M17 8h2M5 12h2M11 12h2',
  components: 'm12 3 9 5-9 5-9-5 9-5M3 12l9 5 9-5M3 16l9 5 9-5',
  forms: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h3M8 18h5',
  charts: 'M4 3v17h17M8 16v-5M13 16V6M18 16V9',
  tables: 'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10M15 10v10',
  icons: 'm12 3 3 6 6 1-5 5 1 6-5-3-5 3 1-6-5-5 6-1 3-6',
  maps: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5M9 3v16M15 5v16',
  file: 'M6 3h8l4 4v14H6zM14 3v5h4',
  warning: 'm12 3 10 18H2L12 3ZM12 9v5M12 17h.01',
  server: 'M3 3h18v8H3zM3 13h18v8H3zM7 7h.01M7 17h.01M12 7h5M12 17h5',
  refresh: 'M20 7v5h-5M4 17v-5h5M6.1 7a7 7 0 0 1 11.6-2L20 8M4 16l2.3 3A7 7 0 0 0 17.9 17',
  chevron: 'm9 5 7 7-7 7',
  book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2V5M4 19a2 2 0 0 1 2-2h14',
  pencil: 'M4 20h4L19 9l-4-4L4 16v4M13 7l4 4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  landmark: 'M12 3 3 8h18L12 3M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 21h18',
  language: 'M4 5h8M8 3v2M10 5c0 4-3 7-6 8M6 9c1 2 3 3.5 5 4M13 21l4-10 4 10M14.5 17h5',
  shapes: 'M11 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M14 13h7v7h-7zM17.5 3 21 10h-7zM3 20l4-7 4 7z',
  akademu: 'M3 21V11h5v10M8 21V3h7v18M15 21V8h6v13M2 21h20M11 7h1M11 11h1M11 15h1M18 12h1M18 16h1',
} as const;

export type IconName = keyof typeof ICON_PATHS;
export const ICON_NAMES: readonly IconName[] = Object.keys(ICON_PATHS).filter(
  (name): name is IconName => Object.hasOwn(ICON_PATHS, name),
);

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="paths[name()]" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly paths = ICON_PATHS;
}
