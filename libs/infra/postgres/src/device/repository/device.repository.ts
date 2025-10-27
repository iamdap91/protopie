import { EntityManager } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { Device } from '../entity';
import { InjectEntityManager } from '@nestjs/typeorm';

@Injectable()
export class DeviceRepository {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async findOneBySerial(serialNumber: string) {
    return await this.entityManager.findOne(Device, {
      where: { serialNumber },
    });
  }

  async save(entity: Device | Device[]): Promise<Device | Device[]> {
    return await this.entityManager.save(entity);
  }
}
