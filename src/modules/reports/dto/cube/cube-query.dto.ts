import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsArray, IsString, IsNumber, Min, Max, ValidateNested } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { CubeTimeDimensionDto } from './cube-time-dimension.dto';
import { CubeFilterDto } from './cube-filter.dto';
import { CubeOrderClause } from './cube.types';

export class CubeQueryDto {
  @ApiPropertyOptional({
    description: 'Array of measures to aggregate',
    example: [
      'email_metrics.total_bounces',
      'email_metrics.total_deliveries',
      'email_metrics.total_receptions'
    ]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  measures?: string[];

  @ApiPropertyOptional({
    description: 'Array of dimensions to group by',
    example: ['email_metrics.campaign_type']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dimensions?: string[];

  @ApiPropertyOptional({
    description: 'Array of time dimensions for time-based analysis',
    type: [CubeTimeDimensionDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CubeTimeDimensionDto)
  timeDimensions?: CubeTimeDimensionDto[];

  @ApiPropertyOptional({
    description: 'Array of filters to apply',
    type: [CubeFilterDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CubeFilterDto)
  filters?: CubeFilterDto[];

  @ApiPropertyOptional({
    description: 'Ordering specification as array of [field, direction] pairs',
    example: [['email_metrics.ingest_date', 'desc']]
  })
  @IsOptional()
  @IsArray()
  order?: CubeOrderClause[];

  @ApiPropertyOptional({
    description: 'Maximum number of results to return',
    example: 100,
    minimum: 1,
    maximum: 10000
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10000)
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @ApiPropertyOptional({
    description: 'Number of results to skip (for pagination)',
    example: 0,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseInt(value))
  offset?: number;
}
