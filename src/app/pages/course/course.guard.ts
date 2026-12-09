import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { findCourseInfo } from '../../data/course-catalog';
import { CourseProgressStore } from './course-progress-store';

/** A material only opens when every material before it is finished. */
export const materialGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const course = findCourseInfo(route.paramMap.get('courseId'));
  if (!course) {
    return router.createUrlTree(['/']);
  }
  const index = course.materialIds.indexOf(route.paramMap.get('materialId') ?? '');
  if (index < 0) {
    return router.createUrlTree(['/belajar', course.id]);
  }
  if (index > 0) {
    const previous = course.materialIds[index - 1];
    if (!inject(CourseProgressStore).isMaterialCompleted(course.id, previous)) {
      return router.createUrlTree(['/belajar', course.id]);
    }
  }
  return true;
};

/** The final exam stays locked until every material is finished. */
export const examGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const course = findCourseInfo(route.paramMap.get('courseId'));
  if (!course) {
    return router.createUrlTree(['/']);
  }
  if (!inject(CourseProgressStore).isCourseComplete(course.id, course.materialIds.length)) {
    return router.createUrlTree(['/belajar', course.id]);
  }
  return true;
};
