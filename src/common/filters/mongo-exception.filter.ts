
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import { MongoServerError } from 'mongodb';

@Catch(MongoServerError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(exception: MongoServerError, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse();

    if (exception.code === 11000) {
      return response.status(409).json({
        statusCode: 409,
        message: 'A record with this value already exists',
      });
    }

    return response.status(500).json({
      statusCode: 500,
      message: 'Database operation failed',
    });
  }
}
