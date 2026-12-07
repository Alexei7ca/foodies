import { NextFunction, Request, Response } from 'express';
import { CheckHealthUseCase } from '../../application/use-cases/health/check-health.use-case';

export class HealthController {
  constructor(private readonly checkHealthUseCase: CheckHealthUseCase) {}

  getHealth = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.checkHealthUseCase.execute();
      const statusCode = result.status === 'ok' ? 200 : 503;
      res.status(statusCode).json(result);
    } catch (error) {
      next(error);
    }
  };
}
