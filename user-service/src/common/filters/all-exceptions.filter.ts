// import {
//   ExceptionFilter,
//   Catch,
//   ArgumentsHost,
//   HttpException,
//   HttpStatus,
// } from '@nestjs/common';
// import { Request, Response } from 'express';

// @Catch()
// export class AllExceptionsFilter implements ExceptionFilter {
//   catch(exception: unknown, host: ArgumentsHost) {
//     const ctx = host.switchToHttp();
//     const response = ctx.getResponse<Response>();
//     const request = ctx.getRequest<Request>();

//     let status =
//       exception instanceof HttpException
//         ? exception.getStatus()
//         : HttpStatus.INTERNAL_SERVER_ERROR;

//     let message =
//       exception instanceof HttpException
//         ? exception.getResponse()
//         : 'Internal server error';

//     // Log full error (stack trace) for dev
//     console.error(exception);

//     response.status(status).json({
//       statusCode: status,
//       timestamp: new Date().toISOString(),
//       path: request.url,
//       message,
//     });
//   }
// }



// import {
//   ExceptionFilter,
//   Catch,
//   ArgumentsHost,
//   HttpException,
//   HttpStatus,
// } from '@nestjs/common';
// import { Request, Response } from 'express';
// import { Prisma } from '@prisma/client';

// @Catch()
// export class AllExceptionsFilter implements ExceptionFilter {
//   catch(exception: unknown, host: ArgumentsHost) {
//     const ctx = host.switchToHttp();
//     const response = ctx.getResponse<Response>();
//     const request = ctx.getRequest<Request>();

//     let status =
//       exception instanceof HttpException
//         ? exception.getStatus()
//         : HttpStatus.INTERNAL_SERVER_ERROR;

//     let message: any;

//     // Handle Prisma errors
//     if (exception instanceof Prisma.PrismaClientKnownRequestError) {
//       switch (exception.code) {
//         case 'P2002': // Unique constraint failed
//           status = HttpStatus.CONFLICT;
//           message = this.parseP2002(exception);
//           break;
//         case 'P2025': // Record not found
//           status = HttpStatus.NOT_FOUND;
//           message = 'Record not found';
//           break;
//         default:
//           status = HttpStatus.BAD_REQUEST;
//           message = exception.message;
//       }
//     } else if (exception instanceof Prisma.PrismaClientValidationError) {
//       status = HttpStatus.BAD_REQUEST;
//       message = exception.message;
//     } else if (exception instanceof HttpException) {
//       message = exception.message;
//     } else if (exception instanceof Error) {
//       message = exception.message;
//     } else {
//       message = 'Internal server error';
//     }

//     // Environment check
//     const isProd = process.env.NODE_ENV === 'production';

//     response.status(status).json({
//       status: 'error',
//       message: isProd ? this.sanitizeMessage(message) : message,
//       // optionally include stack only in dev
//       ...(isProd ? {} : { stack: (exception as any)?.stack }),
//       path: request.url,
//       timestamp: new Date().toISOString(),
//     });
//   }

//   // Custom parser for duplicate fields
//   private parseP2002(exception: Prisma.PrismaClientKnownRequestError) {
//     const target = (exception.meta as any)?.target;
//     return `Duplicate field value: ${target}. Please use another value.`;
//   }

//   // Optional: sanitize message for production
//   private sanitizeMessage(message: string | string[]): string {
//     if (Array.isArray(message)) return message.join(', ');
//     return typeof message === 'string' ? message : 'Something went wrong';
//   }
// }


import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: any;

    // Prisma known errors
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          status = HttpStatus.CONFLICT;
          message = this.parseP2002(exception);
          break;
        case 'P2025':
          status = HttpStatus.NOT_FOUND;
          message = 'Record not found';
          break;
        default:
          status = HttpStatus.BAD_REQUEST;
          message = exception.message;
      }
    }
    // Prisma validation
    else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
    }
    // Nest HttpException
    else if (exception instanceof HttpException) {
      message = exception.message;
    }
    // Normal JS Error
    else if (exception instanceof Error) {
      message = exception.message;
    }
    // Unknown error
    else {
      message = 'Internal server error';
    }

    const isProd = process.env.NODE_ENV === 'production';

    // PRODUCTION => only return minimal info
    if (isProd) {
      return response.status(status).json({
        status: 'error',
        message: this.sanitizeMessage(message),
      });
    }

    // DEVELOPMENT => return full info
    return response.status(status).json({
      status: 'error',
      message,
      stack: (exception as any)?.stack,
    });
  }

  private parseP2002(exception: Prisma.PrismaClientKnownRequestError) {
    const target = (exception.meta as any)?.target;
    return `Duplicate field value: ${target}. Please use another value.`;
  }

  private sanitizeMessage(message: any): string {
    if (Array.isArray(message)) return message.join(', ');
    return typeof message === 'string' ? message : 'Something went wrong';
  }
}
