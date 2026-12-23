import * as yup from 'yup';

export class CreateCourseDto {
  title: string;
  description: string;
}

export const createCourseSchema: yup.ObjectSchema<CreateCourseDto> = yup
  .object({
    title: yup.string().trim().required().max(120),
    description: yup.string().trim().required(),
  })
  .noUnknown();
