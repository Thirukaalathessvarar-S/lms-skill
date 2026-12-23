import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '../common/constants/role.js';
import {
  CurrentUser,
  type LoggedInUser,
} from '../common/decorators/currentUser.decorator.js';
import { ResponseMessage } from '../common/decorators/responseMessage.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { PageQueryDto, pageQuerySchema } from '../common/dto/pageQuery.dto.js';
import { idSchema } from '../common/schema/idSchema.js';
import type { PagedResult } from '../common/utils/pagedResult.js';
import { CourseService } from './course.service.js';
import { CourseResponseDto } from './dto/courseResponse.dto.js';
import { CreateCourseDto, createCourseSchema } from './dto/createCourse.dto.js';
import {
  RequestChangesDto,
  requestChangesSchema,
} from './dto/requestChanges.dto.js';

@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Get()
  findLiveCourses(
    @Query({ schema: pageQuerySchema }) pageQuery: PageQueryDto,
  ): Promise<PagedResult<CourseResponseDto>> {
    return this.courseService.findLiveCourses(pageQuery);
  }

  @Roles(Role.Teacher)
  @ResponseMessage('course created')
  @Post()
  createCourse(
    @Body({ schema: createCourseSchema }) createCourseDto: CreateCourseDto,
    @CurrentUser() user: LoggedInUser,
  ): Promise<CourseResponseDto> {
    return this.courseService.createCourse(createCourseDto, user.id);
  }

  @Roles(Role.Teacher)
  @ResponseMessage('course submitted for review')
  @Patch(':courseId/submit')
  submitForReview(
    @Param('courseId', { schema: idSchema }) courseId: string,
    @CurrentUser() user: LoggedInUser,
  ): Promise<CourseResponseDto> {
    return this.courseService.submitForReview(courseId, user);
  }

  @Roles(Role.Admin)
  @ResponseMessage('changes requested')
  @Patch(':courseId/request-changes')
  requestChanges(
    @Param('courseId', { schema: idSchema }) courseId: string,
    @Body({ schema: requestChangesSchema })
    requestChangesDto: RequestChangesDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.requestChanges(
      courseId,
      requestChangesDto.reviewNote,
    );
  }
}
