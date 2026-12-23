import { ConflictException, ForbiddenException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import { Role } from '../common/constants/role.js';
import { CourseService } from './course.service.js';
import { Course, CourseStatus } from './entity/course.entity.js';

const teacher = { id: 'teacher-1', role: Role.Teacher };
const otherTeacher = { id: 'teacher-2', role: Role.Teacher };

function createServiceWith(course: Partial<Course>) {
  const courseRepository = {
    create: vi.fn((values) => values),
    findOneBy: vi.fn().mockResolvedValue(course),
    save: vi.fn(async (savedCourse) => savedCourse),
  };
  const courseService = new CourseService(
    courseRepository as unknown as Repository<Course>,
  );

  return { courseService, courseRepository };
}

describe('CourseService', () => {
  it('moves a draft course to pending when its teacher submits it', async () => {
    const { courseService } = createServiceWith({
      teacherId: teacher.id,
      status: CourseStatus.Draft,
    });

    const course = await courseService.submitForReview('course-1', teacher);

    expect(course.status).toBe(CourseStatus.Pending);
  });

  it('stops a teacher from submitting a course they do not own', async () => {
    const { courseService } = createServiceWith({
      teacherId: teacher.id,
      status: CourseStatus.Draft,
    });

    await expect(
      courseService.submitForReview('course-1', otherTeacher),
    ).rejects.toThrow(ForbiddenException);
  });

  it('does not submit a course that is already live', async () => {
    const { courseService } = createServiceWith({
      teacherId: teacher.id,
      status: CourseStatus.Approved,
    });

    await expect(
      courseService.submitForReview('course-1', teacher),
    ).rejects.toThrow(ConflictException);
  });

  it('answers with a conflict when the title is already used', async () => {
    const { courseService, courseRepository } = createServiceWith({});
    const databaseError = Object.assign(new Error(), { code: '23505' });
    courseRepository.save.mockRejectedValue(
      new QueryFailedError('INSERT', [], databaseError),
    );

    await expect(
      courseService.createCourse({ title: 'A', description: 'B' }, teacher.id),
    ).rejects.toThrow(ConflictException);
  });
});
