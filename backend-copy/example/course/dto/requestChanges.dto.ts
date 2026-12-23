import * as yup from 'yup';

export class RequestChangesDto {
  reviewNote: string;
}

export const requestChangesSchema: yup.ObjectSchema<RequestChangesDto> = yup
  .object({
    reviewNote: yup.string().trim().required(),
  })
  .noUnknown();
