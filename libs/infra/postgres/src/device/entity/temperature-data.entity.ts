import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Device } from './device.entity';
import { plainToInstance } from 'class-transformer';

@Entity('temperature_data')
export class TemperatureData {
  @PrimaryColumn({ type: 'int', name: 'device_id' })
  deviceId: number; // Foreign Key as a direct column

  @PrimaryColumn({ type: 'timestamp with time zone', name: 'registered_at' })
  registeredAt: Date;

  @Column({ type: 'smallint' })
  temperature: number;

  @ManyToOne(() => Device, (device) => device.temperatureData, {
    onDelete: 'CASCADE',
    lazy: true,
  })
  @JoinColumn({ name: 'device_id' })
  device: Device;

  static create(deviceId: number, temperature: number, registeredAt: Date) {
    return plainToInstance(TemperatureData, {
      deviceId,
      temperature,
      registeredAt,
    });
  }
}
