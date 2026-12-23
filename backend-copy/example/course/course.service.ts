import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../common/constants/role.js';
import type { LoggedInUser } from '../common/decorators/currentUser.decorator.js';
import { PageQueryDto } from '../common/dto/pageQuery.dto.js';
import { isUniqueViolation } from '../common/utils/isUniqueViolation.js';
import { makeSlug } from '../common/utils/makeSlug.js';
import { PagedResult } from '../common/utils/pagedResult.js';
import { CourseResponseDto } from './dto/courseResponse.dto.js';
import { CreateCourseDto } from './dto/createCourse.dto.js';
import { Course, CourseStatus } from './entity/course.entity.js';

const SUBMITTABLE_STATUSES = [
  CourseStatus.Draft,
  CourseStatus.Rejected,
  CourseStatus.ChangesRequested,
];

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  async findLiveCourses(
    pageQuery: PageQueryDto,
  ): Promise<PagedResult<CourseResponseDto>> {
    const [courses, total] = await this.courseRepository.findAndCount({
      where: { status: CourseStatus.Approved },
      order: { createdAt: 'DESC' },
      skip: pageQuery.skip,
      take: pageQuery.limit,
    });

    const courseResponses = courses.map(CourseResponseDto.fromEntity);

    return new PagedResult(courseResponses, total, pageQuery.skip);
  }

  async createCourse(
    createCourseDto: CreateCourseDto,
    teacherId: string,
  ): Promise<CourseResponseDto> {
    const course = this.courseRepository.create({
      title: createCourseDto.title,
      description: createCourseDto.description,
      slug: makeSlug(createCourseDto.title),
      teacherId,
    });
    const savedCourse = await this.saveNewCourse(course);

    return CourseResponseDto.fromEntity(savedCourse);
  }

  async submitForReview(
    courseId: string,
    user: LoggedInUser,
  ): Promise<CourseResponseDto> {
    const course = await this.findCourseOrFail(courseId);
    this.checkCanEdit(course, user);
    if (!SUBMITTABLE_STATUSES.includes(course.status)) {
      throw new ConflictException('This course cannot be submitted now');
    }

    course.status = CourseStatus.Pending;
    const savedCourse = await this.courseRepository.save(course);

    return CourseResponseDto.fromEntity(savedCourse);
  }

  async requestChanges(
    courseId: string,
    reviewNote: string,
  ): Promise<CourseResponseDto> {
    const course = await this.findCourseOrFail(courseId);
    if (course.status !== CourseStatus.Pending) {
      throw new ConflictException('Only a pending course can be reviewed');
    }

    course.status = CourseStatus.ChangesRequested;
    course.reviewNote = reviewNote;
    const savedCourse = await this.courseRepository.save(course);

    return CourseResponseDto.fromEntity(savedCourse);
  }

  private async saveNewCourse(course: Course): Promise<Course> {
    try {
      return await this.courseRepository.save(course);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('A course with this title already exists');
      }
      throw error;
    }
  }

  private async findCourseOrFail(courseId: string): Promise<Course> {
    const course = await this.courseRepository.findOneBy({ id: courseId });
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  private checkCanEdit(course: Course, user: LoggedInUser): void {
    const isOwner = course.teacherId === user.id;
    const isStaff = user.role === Role.Admin || user.role === Role.SuperAdmin;
    if (!isOwner && !isStaff) {
      throw new ForbiddenException('You can edit only your own courses');
    }
  }
}
