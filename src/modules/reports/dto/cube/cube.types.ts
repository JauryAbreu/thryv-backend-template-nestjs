export enum CubeGranularity {
  SECOND = 'second',
  MINUTE = 'minute', 
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year'
}

export type CubeDateRange = string | [string, string];
export type CubeOrderDirection = 'asc' | 'desc';
export type CubeOrderClause = [string, CubeOrderDirection];
