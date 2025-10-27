import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device, DeviceGroup, TemperatureData } from './entity';
import {
  DeviceRepository,
  DeviceGroupRepository,
  TemperatureRepository,
} from './repository';

@Module({
  imports: [TypeOrmModule.forFeature([Device, DeviceGroup, TemperatureData])],
  providers: [DeviceRepository, DeviceGroupRepository, TemperatureRepository],
  exports: [DeviceRepository, DeviceGroupRepository, TemperatureRepository],
})
export class DevicePostgresModule {}
