import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { findCourse } from '../../data/courses';
import { Copy, localize } from '../../data/subject-types';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { FeaturePage } from '../feature-page';
import { CourseProgressStore } from './course-progress-store';

@Component({
  selector: 'app-course',
  imports: [FeaturePage, RouterLink, Icon],
  templateUrl: './course-page.html',
  styleUrl: './course-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoursePage {
  readonly preferences = inject(LayoutPreferences);
  private readonly route = inject(ActivatedRoute);
  private readonly progressStore = inject(CourseProgressStore);
  private readonly courseId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('courseId'))),
    { initialValue: this.route.snapshot.paramMap.get('courseId') },
  );

  readonly course = computed(() => findCourse(this.courseId()));
  readonly materialViews = computed(() => {
    const course = this.course();
    if (!course) {
      return [];
    }
    return course.materials.map((material, index) => ({
      material,
      index,
      completed: this.progressStore.isMaterialCompleted(course.id, material.id),
      unlocked:
        index === 0 ||
        this.progressStore.isMaterialCompleted(course.id, course.materials[index - 1].id),
    }));
  });
  readonly completedCount = computed(() => {
    const course = this.course();
    return course ? this.progressStore.completedMaterialCount(course.id) : 0;
  });
  readonly allCompleted = computed(() => {
    const course = this.course();
    return course ? this.progressStore.isCourseComplete(course.id, course.materials.length) : false;
  });
  readonly exam = computed(() => {
    const course = this.course();
    return course ? this.progressStore.exam(course.id) : null;
  });
  readonly examLabel = computed(() => {
    const exam = this.exam();
    if (exam?.submittedAt) {
      return this.preferences.text('Lihat hasil ujian', 'View exam result');
    }
    if (exam?.startedAt) {
      return this.preferences.text('Lanjutkan ujian', 'Continue exam');
    }
    return this.preferences.text('Mulai ujian', 'Start exam');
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
