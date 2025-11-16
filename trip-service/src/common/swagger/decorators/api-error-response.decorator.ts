import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

export function ApiErrorResponse(
  statusCode: number = 500,
  messageExample: string = 'Something went wrong. Please try again.',
) {
  return applyDecorators(
    ApiResponse({
      status: statusCode,
      description: messageExample,
      schema: {
        example: {
          status: 'error',
          message: messageExample,
        },
      },
    }),
  );
}
