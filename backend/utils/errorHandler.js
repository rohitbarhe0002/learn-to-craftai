import { logError } from './logger.js';

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const HttpStatus = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE: 422,
  INTERNAL_ERROR: 500,
};

export function routeHandler(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}

export function globalErrorHandler(err, req, res, _next) {
  logError('Request error', err, {
    method: req.method,
    path: req.path,
  });

  const statusCode = err.statusCode || err.status || HttpStatus.INTERNAL_ERROR;
  const message = err.isOperational ? err.message : 'Internal server error';
  const code = err.code || 'INTERNAL_ERROR';

  res.status(statusCode).json({
    success: false,
    error: message,
    code,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

export function notFoundHandler(req, res) {
  res.status(HttpStatus.NOT_FOUND).json({
    success: false,
    error: 'Resource not found',
    code: 'NOT_FOUND'
  });
}
