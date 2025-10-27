import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { TemperatureData } from '../entity';

@Injectable()
export class TemperatureRepository {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async figureAverageInTerms(
    deviceId: number,
    start: Date,
    end: Date,
  ): Promise<number> {
    const result = await this.entityManager.query(
      `
      SELECT 
        AVG(temperature) as avg_temperature
      FROM temperature_data 
      WHERE device_id = $1
        AND $2 <= registered_at 
        AND registered_at <= $3
    `,
      [deviceId, start.toISOString(), end.toISOString()],
    );

    return +(+result?.[0]?.avg_temperature).toFixed(2) || 0;
  }

  async save(
    entities: TemperatureData | TemperatureData[],
  ): Promise<TemperatureData | TemperatureData[]> {
    return await this.entityManager.save(entities);
  }

  async insertMany(entities: TemperatureData[]): Promise<void> {
    await this.entityManager.insert(TemperatureData, entities);
  }
}
