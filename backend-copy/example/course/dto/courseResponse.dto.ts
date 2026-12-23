import { Course, CourseStatus } from '../entity/course.entity.js';

export class CourseResponseDto {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: CourseStatus;

  static fromEntity(course: Course): CourseResponseDto {
    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description,
      status: course.status,
    };
  }
}
