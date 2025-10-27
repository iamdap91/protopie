import { Entity, Column, OneToMany } from 'typeorm';
import { Device } from './device.entity';
import { BaseEntity } from '../../base.entity';
import { plainToInstance } from 'class-transformer';

@Entity('device_groups')
export class DeviceGroup extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  serialNumber: string;

  @OneToMany(() => Device, (device) => device.deviceGroup, {
    lazy: true,
    persistence: false,
  })
  devices: Device[];

  static fromSerialNumber(serialNumber: string): DeviceGroup {
    return plainToInstance(DeviceGroup, { serialNumber });
  }
}
