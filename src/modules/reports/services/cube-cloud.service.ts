import { Injectable, Logger, InternalServerErrorException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  CubeQueryDto,
  CubeResponseDto,
  CubeEmailMetricsQueryDto,
  CubeGranularity,
} from '../dto/cube';

@Injectable()
export class CubeCloudService {
  private readonly logger = new Logger(CubeCloudService.name);
  private readonly axiosInstance: AxiosInstance;
  private readonly baseUrl: string;
  private readonly apiToken: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('CUBE_CLOUD_URL') || '';
    this.apiToken = this.configService.get<string>('CUBE_CLOUD_TOKEN') || '';

    if (!this.baseUrl || !this.apiToken) {
      this.logger.warn('Cube Cloud configuration not provided. Please set CUBE_CLOUD_URL and CUBE_CLOUD_TOKEN environment variables.');
    }

    // Temporarily disable SSL certificate verification for development
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
    });

    // Add request/response interceptors for logging
    this.axiosInstance.interceptors.request.use(
      (config: any) => {
        this.logger.debug(`Making request to: ${config.url}`, {
          method: config.method,
          url: config.url,
          query: config.params?.query || config.data?.query,
        });
        return config;
      },
      (error: any) => {
        this.logger.error('Request error:', error.message);
        return Promise.reject(error);
      }
    );

    this.axiosInstance.interceptors.response.use(
      (response: any) => {
        this.logger.debug(`Response received from: ${response.config.url}`, {
          status: response.status,
          dataLength: response.data?.data?.length,
        });
        return response;
      },
      (error: any) => {
        this.logger.error('Response error:', {
          status: error.response?.status,
          message: error.message,
          url: error.config?.url,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check if Cube Cloud service is available and properly configured
   */
  async healthCheck(): Promise<boolean> {
    try {
      if (!this.baseUrl || !this.apiToken) {
        return false;
      }

      // Simple health check query
      const healthQuery: CubeQueryDto = {
        measures: [],
        dimensions: [],
        timeDimensions: []
      };

      const response = await this.axiosInstance.get('/load', {
        params: { query: JSON.stringify(healthQuery) },
        timeout: 5000,
      });

      return response.status === 200;
    } catch (error: any) {
      this.logger.error('Cube Cloud health check failed:', error.message);
      return false;
    }
  }

  /**
   * Execute a Cube query using REST API
   */
  async executeQuery(query: CubeQueryDto): Promise<CubeResponseDto> {
    try {
      if (!this.baseUrl || !this.apiToken) {
        throw new ServiceUnavailableException(
          'Cube Cloud is not configured. Please set CUBE_CLOUD_URL and CUBE_CLOUD_TOKEN environment variables.'
        );
      }

      this.validateQuery(query);

      this.logger.log('Executing Cube query', {
        measures: query.measures?.length || 0,
        dimensions: query.dimensions?.length || 0,
        timeDimensions: query.timeDimensions?.length || 0,
      });

      const response: AxiosResponse<CubeResponseDto> = await this.axiosInstance.get('/v1/load', {
        params: { query: JSON.stringify(query) },
      });

      this.logger.log('Cube query executed successfully', {
        resultCount: response.data.data?.length || 0,
      });

      return response.data;
    } catch (error: any) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      this.logger.error('Error executing Cube query:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      if (error.response?.status === 400) {
        throw new BadRequestException(
          `Invalid Cube query: ${error.response?.data?.error || error.message}`
        );
      }

      if (error.response?.status === 401 || error.response?.status === 403) {
        throw new ServiceUnavailableException(
          'Cube Cloud authentication failed. Please check your API token.'
        );
      }

      throw new ServiceUnavailableException(
        `Cube Cloud service unavailable: ${error.message}`
      );
    }
  }

  /**
   * Execute email metrics query
   * @param query The email metrics query to execute
   * @returns Promise with email metrics data
   */
  async executeEmailMetricsQuery(query: CubeEmailMetricsQueryDto): Promise<CubeResponseDto> {
    try {
      this.logger.log('Executing email metrics query', {
        dateRange: query.timeDimensions?.[0]?.dateRange,
        granularity: query.timeDimensions?.[0]?.granularity,
        filters: query.filters?.length || 0,
      });

      return await this.executeQuery(query);
    } catch (error: any) {
      this.logger.error('Failed to execute email metrics query', {
        error: error.message,
        query: JSON.stringify(query, null, 2),
      });
      throw error;
    }
  }

  /**
   * Test the connection to Cube Cloud API
   * @returns Promise<boolean> indicating if the connection is successful
   */
  async testConnection(): Promise<boolean> {
    try {
      this.logger.log('Testing Cube Cloud connection');

      const testQuery: CubeQueryDto = {
        measures: ['email_metrics.total_deliveries'],
        timeDimensions: [{
          dimension: 'email_metrics.ingest_date',
          granularity: CubeGranularity.DAY,
          dateRange: 'last 1 day'
        }],
        limit: 1,
      };

      await this.executeQuery(testQuery);
      
      this.logger.log('Cube Cloud connection test successful');
      return true;
    } catch (error: any) {
      this.logger.error('Cube Cloud connection test failed', {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Get available cubes and their metadata
   */
  async getCubesMetadata(): Promise<any> {
    try {
      if (!this.baseUrl || !this.apiToken) {
        throw new ServiceUnavailableException('Cube Cloud is not configured');
      }

      const response = await this.axiosInstance.get('/v1/meta');
      return response.data;
    } catch (error: any) {
      this.logger.error('Error fetching cubes metadata:', error.message);
      throw new ServiceUnavailableException(
        `Unable to fetch cubes metadata: ${error.message}`
      );
    }
  }

  /**
   * Validate Cube query structure
   */
  private validateQuery(query: CubeQueryDto): void {
    if (!query || typeof query !== 'object') {
      throw new BadRequestException('Query must be a valid object');
    }

    // Validate measures
    if (query.measures && !Array.isArray(query.measures)) {
      throw new BadRequestException('Measures must be an array');
    }

    // Validate dimensions  
    if (query.dimensions && !Array.isArray(query.dimensions)) {
      throw new BadRequestException('Dimensions must be an array');
    }

    // Validate timeDimensions
    if (query.timeDimensions && !Array.isArray(query.timeDimensions)) {
      throw new BadRequestException('TimeDimensions must be an array');
    }

    // Validate that at least one measure or dimension is provided
    const hasMeasures = query.measures && query.measures.length > 0;
    const hasDimensions = query.dimensions && query.dimensions.length > 0;
    const hasTimeDimensions = query.timeDimensions && query.timeDimensions.length > 0;

    if (!hasMeasures && !hasDimensions && !hasTimeDimensions) {
      throw new BadRequestException(
        'Query must include at least one measure, dimension, or time dimension'
      );
    }

    // Validate time dimensions structure
    if (query.timeDimensions) {
      for (const td of query.timeDimensions) {
        if (!td.dimension || typeof td.dimension !== 'string') {
          throw new BadRequestException('Time dimension must have a valid dimension string');
        }
      }
    }
  }

  /**
   * Check if service is configured
   */
  isConfigured(): boolean {
    return !!(this.baseUrl && this.apiToken);
  }
}
