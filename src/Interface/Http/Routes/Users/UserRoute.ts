import type { Request, Response } from 'express';
import { AppError } from '../../../../Kernel/Exception/AppError.ts';

export const userId = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (id !== 100) {
    throw new AppError('not-authorized');
  }

  res.status(200).json({
    message: 'user founded',
    status: 200,
  });
};
