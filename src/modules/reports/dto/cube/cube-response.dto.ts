import { ApiProperty } from '@nestjs/swagger';
import { CubeDataPointDto } from './cube-data-point.dto';
import { CubeQueryDto } from './cube-query.dto';
import { CubeAnnotationDto } from './cube-annotation.dto';

export class CubeResponseDto {
  @ApiProperty({
    description: 'Query result data',
    type: [CubeDataPointDto]
  })
  data: CubeDataPointDto[];

  @ApiProperty({
    description: 'Original query that generated this response',
    type: CubeQueryDto
  })
  query: CubeQueryDto;

  @ApiProperty({
    description: 'Metadata about the query structure',
    type: CubeAnnotationDto
  })
  annotation: CubeAnnotationDto;

  @ApiProperty({
    description: 'Response generation timestamp',
    example: '2023-12-01T10:30:00.000Z'
  })
  generatedAt: string;

  @ApiProperty({
    description: 'Data source identifier',
    example: 'cube-cloud'
  })
  source: string;
}
