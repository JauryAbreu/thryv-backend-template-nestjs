import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CubeCloudService } from '../services/cube-cloud.service';
import { CubeQueryDto, CubeGranularity } from '../dto/cube';

describe('CubeCloudService', () => {
  let service: CubeCloudService;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn((key: string) => {
        switch (key) {
          case 'CUBE_CLOUD_URL':
            return 'https://test.cubecloud.dev';
          case 'CUBE_CLOUD_TOKEN':
            return 'test-token';
          default:
            return undefined;
        }
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CubeCloudService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<CubeCloudService>(CubeCloudService);
    configService = module.get<ConfigService>(ConfigService) as jest.Mocked<ConfigService>;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should be properly configured', () => {
    // Debug: Check what config service returns
    expect(configService.get('CUBE_CLOUD_URL')).toBe('https://test.cubecloud.dev');
    expect(configService.get('CUBE_CLOUD_TOKEN')).toBe('test-token');
    expect(service.isConfigured()).toBe(true);
  });

  it('should validate query structure', async () => {
    const invalidQuery = {} as CubeQueryDto;
    
    await expect(service.executeQuery(invalidQuery)).rejects.toThrow();
  });

  it('should create valid test query', () => {
    const testQuery: CubeQueryDto = {
      measures: ['Emails.count'],
      timeDimensions: [{
        dimension: 'Emails.createdAt',
        granularity: CubeGranularity.DAY,
        dateRange: 'last 7 days'
      }],
      limit: 10,
    };

    expect(testQuery).toBeDefined();
    expect(testQuery.measures).toHaveLength(1);
    expect(testQuery.timeDimensions).toHaveLength(1);
    expect(testQuery.timeDimensions?.[0]?.granularity).toBe(CubeGranularity.DAY);
  });

  it('should handle missing configuration gracefully', async () => {
    const serviceWithoutConfig = new CubeCloudService({
      get: () => undefined,
    } as any);

    expect(serviceWithoutConfig.isConfigured()).toBe(false);

    const testQuery: CubeQueryDto = {
      measures: ['test'],
    };

    await expect(serviceWithoutConfig.executeQuery(testQuery)).rejects.toThrow(
      'Cube Cloud is not configured'
    );
  });
});
