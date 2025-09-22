import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CubeQueryDto } from './cube-query.dto';
import { CubeTimeDimensionDto } from './cube-time-dimension.dto';

export class CubeEmailMetricsQueryDto extends CubeQueryDto {
  @ApiProperty({
    description: 'Email metrics measures to aggregate',
    example: [
      'email_metrics.total_bounces',
      'email_metrics.total_deliveries',
      'email_metrics.total_receptions',
      'email_metrics.total_unique_clicks',
      'email_metrics.total_unique_opens'
    ]
  })
  @IsArray()
  @IsString({ each: true })
  measures: string[];

  @ApiProperty({
    description: 'Time dimension for email metrics',
    type: [CubeTimeDimensionDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CubeTimeDimensionDto)
  timeDimensions: CubeTimeDimensionDto[];
}
