// 营收相关类型定义

// 营收记录类型
export interface RevenueRecord {
  id: string;
  amount: number;
  type: RevenueType;
  date: string;
  description?: string;
  userId: string;
  createTime: number;
  updateTime: number;
}

// 营收类型枚举
export enum RevenueType {
  SALES = 'sales',           // 销售收入
  SERVICE = 'service',       // 服务收入
  INVESTMENT = 'investment', // 投资收入
  OTHER = 'other'           // 其他收入
}

// 营收类型显示名称映射
export const RevenueTypeNames: Record<RevenueType, string> = {
  [RevenueType.SALES]: '销售收入',
  [RevenueType.SERVICE]: '服务收入',
  [RevenueType.INVESTMENT]: '投资收入',
  [RevenueType.OTHER]: '其他收入'
};

// 营收统计数据
export interface RevenueStats {
  totalAmount: number;        // 总收入
  monthlyAmount: number;      // 本月收入
  yearlyAmount: number;       // 本年收入
  recordCount: number;        // 记录总数
  avgAmount: number;          // 平均收入
  typeStats: RevenueTypeStats[]; // 按类型统计
}

// 按类型统计
export interface RevenueTypeStats {
  type: RevenueType;
  amount: number;
  count: number;
  percentage: number;
}

// 营收查询参数
export interface RevenueQuery {
  startDate?: string;
  endDate?: string;
  type?: RevenueType;
  page?: number;
  pageSize?: number;
}

// API 响应基础类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
}

// 分页响应类型
export interface PageResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}