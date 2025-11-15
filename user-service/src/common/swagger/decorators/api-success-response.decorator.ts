import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { BaseSuccessResponse } from '../api-response.schema';


export function ApiSuccessResponse<T extends Type<any>>(
  message: string,
  dataType?: T,
) {
  const schema: any = {
    allOf: [
      { $ref: getSchemaPath(BaseSuccessResponse) },
      {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          message: { type: 'string', example: message },
        },
        required: ['status', 'message'],
      },
    ],
  };

  // Only add data property if we have a DTO
  if (dataType) {
    return applyDecorators(
      ApiExtraModels(BaseSuccessResponse, dataType),
      ApiResponse({
        status: 200,
        description: message,
        schema: {
          ...schema,
          allOf: [
            ...schema.allOf,
            {
              properties: {
                data: { $ref: getSchemaPath(dataType) },
              },
            },
          ],
        },
      }),
    );
  }

  // No data → clean response, no data field at all in schema
  return applyDecorators(
    ApiExtraModels(BaseSuccessResponse),
    ApiResponse({
      status: 200,
      description: message,
      schema,
    }),
  );
}