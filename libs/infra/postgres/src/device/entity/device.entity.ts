import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { DeviceGroup } from './device-group.entity';
import { TemperatureData } from './temperature-data.entity';
import { BaseEntity } from '../../base.entity';

@Entity('devices')
export class Device extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  serialNumber: string;

  @Column({ type: 'int', name: 'device_group_id' })
  deviceGroupId: number; // Foreign Key as a direct column

  @ManyToOne(() => DeviceGroup, (deviceGroup) => deviceGroup.devices, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'device_group_id' })
  deviceGroup: DeviceGroup;

  @OneToMany(
    () => TemperatureData,
    (temperatureData) => temperatureData.device,
    { lazy: true, persistence: false },
  )
  temperatureData: TemperatureData[];

  static create(serialNumber: string, deviceGroupId: number) {
    return plainToInstance(Device, { serialNumber, deviceGroupId });
  }
}
