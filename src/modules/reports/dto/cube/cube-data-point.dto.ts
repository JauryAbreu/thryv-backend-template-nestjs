/**
 * Dynamic data point with metric values
 * Example: {
 *   'email_metrics.ingest_date': '2023-01-01T00:00:00.000',
 *   'email_metrics.total_bounces': 125,
 *   'email_metrics.total_deliveries': 8500
 * }
 */
export class CubeDataPointDto {
  [key: string]: any;
}
