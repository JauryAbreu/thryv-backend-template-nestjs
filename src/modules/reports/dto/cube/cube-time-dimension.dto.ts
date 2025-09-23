import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { CubeGranularity, CubeDateRange } from './cube.types';

export class CubeTimeDimensionDto {
  @ApiProperty({
    description: 'The dimension name for time-based grouping',
    example: 'email_metrics.ingest_date'
  })
  @IsString()
  dimension: string;

  @ApiPropertyOptional({
    description: 'Time granularity for grouping',
    enum: CubeGranularity,
    example: CubeGranularity.DAY
  })
  @IsOptional()
  @IsEnum(CubeGranularity)
  granularity?: CubeGranularity;

  @ApiPropertyOptional({
    description: 'Date range for filtering. Can be a string or array of two dates',
    example: ['2023-01-01', '2023-12-31'],
    oneOf: [
      { type: 'string', example: 'last 30 days' },
      { type: 'array', items: { type: 'string' }, example: ['2023-01-01', '2023-12-31'] }
    ]
  })
  @IsOptional()
  dateRange?: CubeDateRange;
}
