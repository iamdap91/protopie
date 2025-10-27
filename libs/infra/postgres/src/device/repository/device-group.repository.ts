import { EntityManager } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { DeviceGroup } from '../entity';
import { InjectEntityManager } from '@nestjs/typeorm';
import { StatisticsByDeviceGroup } from '../interface';

@Injectable()
export class DeviceGroupRepository {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async findOneBySerial(serialNumber: string) {
    return await this.entityManager.findOne(DeviceGroup, {
      where: { serialNumber },
    });
  }

  async save(entity: DeviceGroup | DeviceGroup[]) {
    return await this.entityManager.save(entity);
  }

  async figureStatsByDeviceGroup(
    start: Date,
    end: Date,
  ): Promise<StatisticsByDeviceGroup[]> {
    const result = await this.entityManager.query(
      `
      SELECT
        MAX(td.temperature) as max_temperature,
        MIN(td.temperature) as min_temperature,
        AVG(td.temperature) as avg_temperature,
        COUNT(DISTINCT td.device_id) as device_count,
        dg.id as device_group_id,
        dg.serial_number as device_group_serial_number
      FROM temperature_data td
      INNER JOIN devices d ON td.device_id = d.id
      INNER JOIN device_groups dg ON d.device_group_id = dg.id
      WHERE 
        td.registered_at >= $1 AND
        td.registered_at <= $2
      GROUP BY dg.id, dg.serial_number
    `,
      [start.toISOString(), end.toISOString()],
    );

    return result.map((stats) => {
      return {
        maxTemperature: parseFloat(stats.max_temperature) || 0,
        minTemperature: parseFloat(stats.min_temperature) || 0,
        avgTemperature:
          parseFloat(Number(stats.avg_temperature).toFixed(2)) || 0,
        deviceCount: parseInt(stats.device_count) || 0,
        groupId: stats.device_group_id,
        groupSerialNumber: stats.device_group_serial_number,
      };
    });
  }
}
