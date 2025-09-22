import { Injectable, Logger } from '@nestjs/common';
import { CustomerService } from '../customer/services/customer.service';
import { CompanyService } from '../company/services/company.service';
import { AnalyticsResponseDto, DashboardSummaryResponseDto, MetricDto, ChartDataPointDto, DistributionDataDto, ReportQueryDto } from './dto/reports.dto';

export interface ReportOptions {
  startDate?: string;
  endDate?: string;
  granularity?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  limit?: number;
  offset?: number;
}

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly customerService: CustomerService,
    private readonly companyService: CompanyService,
  ) {}

  async getCustomerAnalytics(options: ReportOptions = {}): Promise<AnalyticsResponseDto> {
    try {
      this.logger.log(`Fetching customer analytics with options: ${JSON.stringify(options)}`);
      
      // Get customer data
      const customerResult = await this.customerService.findAll();
      const customers = customerResult.customers;
      const totalCustomers = customerResult.total;

      // Calculate status distribution
      const statusCounts = customers.reduce((acc: Record<string, number>, customer: any) => {
        const status = customer.status || 'unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Calculate gender distribution
      const genderCounts = customers.reduce((acc: Record<string, number>, customer: any) => {
        const gender = customer.gender || 'not_specified';
        acc[gender] = (acc[gender] || 0) + 1;
        return acc;
      }, {});

      // Create metrics
      const metrics: MetricDto[] = [
        {
          label: 'Total Customers',
          value: totalCustomers,
          previousValue: Math.floor(totalCustomers * 0.9), // Mock previous value
          change: 10
        }
      ];

      // Create chart data (mock time series)
      const chartData: ChartDataPointDto[] = Array.from({ length: 12 }, (_, i) => ({
        label: `Month ${i + 1}`,
        value: Math.floor(Math.random() * 100) + 50
      }));

      // Create status distribution
      const statusDistribution: DistributionDataDto[] = Object.entries(statusCounts).map(([name, value]) => ({
        name,
        value: value as number,
        percentage: ((value as number) / totalCustomers) * 100
      }));

      // Create additional distribution (gender)
      const additionalDistribution: DistributionDataDto[] = Object.entries(genderCounts).map(([name, value]) => ({
        name,
        value: value as number,
        percentage: ((value as number) / totalCustomers) * 100
      }));

      return {
        metrics,
        chartData,
        statusDistribution,
        additionalDistribution,
        generatedAt: new Date().toISOString(),
        totalRecords: totalCustomers
      };

    } catch (error) {
      this.logger.error(`Error fetching customer analytics: ${error.message}`);
      throw error;
    }
  }

  async getCompanyAnalytics(options: ReportOptions = {}): Promise<AnalyticsResponseDto> {
    try {
      this.logger.log(`Fetching company analytics with options: ${JSON.stringify(options)}`);
      
      // Get company data
      const companyResult = await this.companyService.findAll();
      const companies = companyResult.companies;
      const totalCompanies = companyResult.count;

      // Calculate status distribution
      const statusCounts = companies.reduce((acc: Record<string, number>, company: any) => {
        const status = company.status || 'unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Create metrics
      const metrics: MetricDto[] = [
        {
          label: 'Total Companies',
          value: totalCompanies,
          previousValue: Math.floor(totalCompanies * 0.85), // Mock previous value
          change: 15
        }
      ];

      // Create chart data (mock time series)
      const chartData: ChartDataPointDto[] = Array.from({ length: 12 }, (_, i) => ({
        label: `Month ${i + 1}`,
        value: Math.floor(Math.random() * 50) + 25
      }));

      // Create status distribution
      const statusDistribution: DistributionDataDto[] = Object.entries(statusCounts).map(([name, value]) => ({
        name,
        value: value as number,
        percentage: ((value as number) / totalCompanies) * 100
      }));

      return {
        metrics,
        chartData,
        statusDistribution,
        additionalDistribution: [], // Companies don't have gender distribution
        generatedAt: new Date().toISOString(),
        totalRecords: totalCompanies
      };

    } catch (error) {
      this.logger.error(`Error fetching company analytics: ${error.message}`);
      throw error;
    }
  }

  async getDashboardSummary(): Promise<DashboardSummaryResponseDto> {
    try {
      this.logger.log('Generating dashboard summary');

      const [customerAnalytics, companyAnalytics] = await Promise.all([
        this.getCustomerAnalytics(),
        this.getCompanyAnalytics()
      ]);

      return {
        customerAnalytics,
        companyAnalytics,
        generatedAt: new Date().toISOString()
      };

    } catch (error) {
      this.logger.error(`Error generating dashboard summary: ${error.message}`);
      throw error;
    }
  }
}
