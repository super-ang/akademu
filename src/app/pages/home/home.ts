import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BERANDA_BANNER, COURSE_CATALOG } from '../../data/course-catalog';
import { Copy, localize } from '../../data/subject-types';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { CourseProgressStore } from '../course/course-progress-store';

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
  readonly courses = COURSE_CATALOG;
  readonly banner = BERANDA_BANNER;
  private readonly progressStore = inject(CourseProgressStore);

  readonly summaries = computed(() => {
    const text = this.preferences.text.bind(this.preferences);
    const ready = this.progressStore.ready();
    const summaries: Record<
      string,
      { completed: number; total: number; label: string; percent: number }
    > = {};
    for (const course of this.courses) {
      const total = course.materialIds.length;
      const completed = ready ? this.progressStore.completedMaterialCount(course.id) : 0;
      const exam = ready ? this.progressStore.exam(course.id) : null;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      let label: string;
      if (exam?.submittedAt) {
        label = text(
          'Ujian selesai. Lihat hasil atau ulangi ujian.',
          'Exam completed. View the result or retake it.',
        );
      } else if (completed === total) {
        label = text(
          'Semua materi selesai. Ujian sudah terbuka.',
          'All materials completed. The exam is unlocked.',
        );
      } else if (completed > 0) {
        label = text(
          `${completed} dari ${total} materi selesai.`,
          `${completed} of ${total} materials completed.`,
        );
      } else {
        label = text(
          `${total} materi menanti. Mulai dari materi pertama.`,
          `${total} materials await. Start with the first one.`,
        );
      }
      summaries[course.id] = { completed, total, label, percent };
    }
    return summaries;
  });

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  hideBrokenImage(event: Event): void {
    if (event.target instanceof HTMLImageElement) {
      event.target.hidden = true;
    }
  }
}
