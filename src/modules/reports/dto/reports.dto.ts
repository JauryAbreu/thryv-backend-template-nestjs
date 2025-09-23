import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum ReportGranularity {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year'
}

export class ReportQueryDto {
  @ApiPropertyOptional({
    description: 'Start date for the report (ISO 8601 format)',
    example: '2023-01-01T00:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for the report (ISO 8601 format)',
    example: '2023-12-31T23:59:59.999Z'
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Time granularity for the report',
    enum: ReportGranularity,
    example: ReportGranularity.MONTH
  })
  @IsOptional()
  @IsEnum(ReportGranularity)
  granularity?: ReportGranularity;

  @ApiPropertyOptional({
    description: 'Number of results to return',
    example: 100,
    minimum: 1,
    maximum: 1000
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @ApiPropertyOptional({
    description: 'Number of results to skip',
    example: 0,
    minimum: 0
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  offset?: number;
}

export class MetricDto {
  @ApiProperty({
    description: 'Metric label',
    example: 'Total Customers'
  })
  label: string;

  @ApiProperty({
    description: 'Metric value',
    example: 1250
  })
  value: number;

  @ApiProperty({
    description: 'Previous period value for comparison',
    example: 1100
  })
  previousValue: number;

  @ApiProperty({
    description: 'Percentage change from previous period',
    example: 13.64
  })
  change: number;
}

export class ChartDataPointDto {
  @ApiProperty({
    description: 'Data point label (usually date)',
    example: '2023-01'
  })
  label: string;

  @ApiProperty({
    description: 'Data point value',
    example: 125
  })
  value: number;
}

export class DistributionDataDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Active'
  })
  name: string;

  @ApiProperty({
    description: 'Category value',
    example: 850
  })
  value: number;

  @ApiProperty({
    description: 'Percentage of total',
    example: 68.5
  })
  percentage: number;
}

export class AnalyticsResponseDto {
  @ApiProperty({
    description: 'Key metrics summary',
    type: [MetricDto]
  })
  metrics: MetricDto[];

  @ApiProperty({
    description: 'Time series chart data',
    type: [ChartDataPointDto]
  })
  chartData: ChartDataPointDto[];

  @ApiProperty({
    description: 'Status distribution data',
    type: [DistributionDataDto]
  })
  statusDistribution: DistributionDataDto[];

  @ApiProperty({
    description: 'Additional distribution data (e.g., gender, category)',
    type: [DistributionDataDto]
  })
  additionalDistribution: DistributionDataDto[];

  @ApiProperty({
    description: 'Report generation timestamp',
    example: '2023-12-01T10:30:00.000Z'
  })
  generatedAt: string;

  @ApiProperty({
    description: 'Total number of records in the dataset',
    example: 1250
  })
  totalRecords: number;
}

export class DashboardSummaryResponseDto {
  @ApiProperty({
    description: 'Customer analytics summary',
    type: AnalyticsResponseDto
  })
  customerAnalytics: AnalyticsResponseDto;

  @ApiProperty({
    description: 'Company analytics summary',
    type: AnalyticsResponseDto
  })
  companyAnalytics: AnalyticsResponseDto;

  @ApiProperty({
    description: 'Dashboard generation timestamp',
    example: '2023-12-01T10:30:00.000Z'
  })
  generatedAt: string;
}
