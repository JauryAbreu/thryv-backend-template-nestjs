import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ReportsService } from './reports.service';
import { CubeCloudService } from './services/cube-cloud.service';
import { ReportQueryDto, AnalyticsResponseDto, DashboardSummaryResponseDto } from './dto/reports.dto';
import { CubeQueryDto, CubeResponseDto, CubeEmailMetricsQueryDto } from './dto/cube';
import { RolesGuard } from '../../common/auth/guards/roles.guard';
import { Roles } from '../../common/auth/decorators/roles.decorator';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(ThrottlerGuard, RolesGuard)
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly cubeCloudService: CubeCloudService,
  ) {}

  @Get('dashboard')
  @Roles('admin', 'manager', 'viewer')
  @ApiOperation({
    summary: 'Get dashboard summary',
    description: 'Retrieves a high-level summary of key metrics for the dashboard',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard summary retrieved successfully',
    type: DashboardSummaryResponseDto,
  })
  async getDashboardSummary(): Promise<DashboardSummaryResponseDto> {
    return this.reportsService.getDashboardSummary();
  }

  @Get('customers/analytics')
  @Roles('admin', 'manager', 'viewer')
  @ApiOperation({
    summary: 'Get customer analytics',
    description: 'Retrieves detailed customer analytics with optional date filtering and aggregation',
  })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'granularity', required: false, enum: ['day', 'week', 'month', 'quarter', 'year'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Customer analytics retrieved successfully',
    type: AnalyticsResponseDto,
  })
  async getCustomerAnalytics(@Query() query: ReportQueryDto): Promise<AnalyticsResponseDto> {
    return this.reportsService.getCustomerAnalytics({
      startDate: query.startDate,
      endDate: query.endDate,
      granularity: query.granularity,
      limit: query.limit,
      offset: query.offset,
    });
  }

  @Get('companies/analytics')
  @Roles('admin', 'manager', 'viewer')
  @ApiOperation({
    summary: 'Get company analytics',
    description: 'Retrieves detailed company analytics with optional date filtering and aggregation',
  })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'granularity', required: false, enum: ['day', 'week', 'month', 'quarter', 'year'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Company analytics retrieved successfully',
    type: AnalyticsResponseDto,
  })
  async getCompanyAnalytics(@Query() query: ReportQueryDto): Promise<AnalyticsResponseDto> {
    return this.reportsService.getCompanyAnalytics({
      startDate: query.startDate,
      endDate: query.endDate,
      granularity: query.granularity,
      limit: query.limit,
      offset: query.offset,
    });
  }

  @Post('cube/query')
  //@Roles('admin', 'manager', 'viewer')
  @ApiOperation({
    summary: 'Execute Cube Cloud query',
    description: 'Execute a custom query against Cube Cloud API',
  })
  @ApiResponse({
    status: 200,
    description: 'Cube query executed successfully',
    type: CubeResponseDto,
  })
  async executeCubeQuery(@Body() query: CubeQueryDto): Promise<CubeResponseDto> {
    return this.cubeCloudService.executeQuery(query);
  }

  @Post('cube/email-metrics')
  //@Roles('admin', 'manager', 'viewer')
  @ApiOperation({
    summary: 'Get email metrics from Cube Cloud',
    description: 'Retrieve email-specific metrics and analytics from Cube Cloud',
  })
  @ApiResponse({
    status: 200,
    description: 'Email metrics retrieved successfully',
    type: CubeResponseDto,
  })
  async getEmailMetrics(@Body() query: CubeEmailMetricsQueryDto): Promise<CubeResponseDto> {
    return this.cubeCloudService.executeEmailMetricsQuery(query);
  }

  @Get('cube/health')
  //@Roles('admin', 'manager')
  @ApiOperation({
    summary: 'Check Cube Cloud connection',
    description: 'Test the connection to Cube Cloud API',
  })
  @ApiResponse({
    status: 200,
    description: 'Cube Cloud connection status',
    schema: {
      type: 'object',
      properties: {
        isConnected: { type: 'boolean' },
        message: { type: 'string' }
      }
    }
  })
  async checkCubeCloudHealth(): Promise<{ isConnected: boolean; message: string }> {
    const isConnected = await this.cubeCloudService.testConnection();
    return {
      isConnected,
      message: isConnected 
        ? 'Cube Cloud connection is healthy' 
        : 'Cube Cloud connection failed'
    };
  }

  @Get('cube/meta')
  //@Roles('admin', 'manager')
  @ApiOperation({
    summary: 'Get Cube Cloud metadata',
    description: 'Retrieve available measures, dimensions, and schemas from Cube Cloud',
  })
  @ApiResponse({
    status: 200,
    description: 'Cube Cloud metadata retrieved successfully',
  })
  async getCubeMetadata(): Promise<any> {
    return this.cubeCloudService.getCubesMetadata();
  }
}
