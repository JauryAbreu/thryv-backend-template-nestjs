import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray } from 'class-validator';

export class CubeFilterDto {
  @ApiProperty({
    description: 'The dimension or measure to filter',
    example: 'email_metrics.campaign_id'
  })
  @IsString()
  member: string;

  @ApiProperty({
    description: 'Filter operator',
    example: 'equals'
  })
  @IsString()
  operator: string;

  @ApiProperty({
    description: 'Filter values',
    example: ['campaign_123', 'campaign_456']
  })
  @IsArray()
  values: any[];
}
