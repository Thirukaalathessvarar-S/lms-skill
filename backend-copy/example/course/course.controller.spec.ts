import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CourseController } from './course.controller.js';
import { CourseService } from './course.service.js';

const courseService = { createCourse: vi.fn(), requestChanges: vi.fn() };

describe('CourseController validation', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [CourseController],
      providers: [{ provide: CourseService, useValue: courseService }],
    }).compile();
    app = testingModule.createNestApplication();
    app.use((req: { user?: object }, _res: unknown, next: () => void) => {
      req.user = { id: 'teacher-1' };
      next();
    });
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(() => app.close());

  it('trims the text and drops fields that are not in the schema', async () => {
    await request(app.getHttpServer())
      .post('/courses')
      .send({ title: ' Forex ', description: 'Basics', status: 'approved' })
      .expect(201);

    expect(courseService.createCourse).toHaveBeenCalledWith(
      { title: 'Forex', description: 'Basics' },
      'teacher-1',
    );
  });

  it('answers with one message for each wrong field', async () => {
    const response = await request(app.getHttpServer())
      .post('/courses')
      .send({})
      .expect(400);

    expect(response.body.message).toEqual([
      'title: title is a required field',
      'description: description is a required field',
    ]);
  });

  it('refuses an id that is not a uuid', async () => {
    await request(app.getHttpServer())
      .patch('/courses/not-an-id/request-changes')
      .send({ reviewNote: 'Fix the title' })
      .expect(400);
  });
});
