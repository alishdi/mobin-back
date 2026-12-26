export interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  meta?: Record<string, any>;
  timestamp: string;
  path: string;
}
