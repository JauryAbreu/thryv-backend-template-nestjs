import { ApiProperty } from '@nestjs/swagger';

export class CubeAnnotationDto {
  @ApiProperty({
    description: 'Measures metadata'
  })
  measures: Record<string, any>;

  @ApiProperty({
    description: 'Dimensions metadata'
  })
  dimensions: Record<string, any>;

  @ApiProperty({
    description: 'Segments metadata'
  })
  segments: Record<string, any>;

  @ApiProperty({
    description: 'Time dimensions metadata'
  })
  timeDimensions: Record<string, any>;
}
