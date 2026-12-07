import { HealthRepository } from '../../../domain/repositories/health-repository.interface';

export interface HealthStatusResult {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  timestamp: string;
  uptimeSeconds: number;
}

export class CheckHealthUseCase {
  constructor(private readonly healthRepository: HealthRepository) {}

  async execute(): Promise<HealthStatusResult> {
    const isDatabaseConnected = await this.healthRepository.ping();

    return {
      status: isDatabaseConnected ? 'ok' : 'degraded',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }
}
