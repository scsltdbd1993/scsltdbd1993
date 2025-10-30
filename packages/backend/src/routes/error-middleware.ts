import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: 'Validation failed', issues: err.issues });
  }

  if (err instanceof Error) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }

  console.error('Unknown error', err);
  return res.status(500).json({ message: 'Unknown server error' });
}
