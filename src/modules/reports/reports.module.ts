import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { CubeCloudService } from './services/cube-cloud.service';
import { CustomerModule } from '../customer/customer.module';
import { CompanyModule } from '../company/company.module';

@Module({
  imports: [CustomerModule, CompanyModule, ConfigModule],
  controllers: [ReportsController],
  providers: [ReportsService, CubeCloudService],
  exports: [ReportsService, CubeCloudService],
})
export class ReportsModule {}
