export interface HealthRepository {
  ping(): Promise<boolean>;
}
