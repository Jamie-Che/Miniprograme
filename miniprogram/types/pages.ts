/**
 * 页面数据类型定义
 */

import { RevenueRecord, RevenueType } from './revenue';

/**
 * 营收列表页面数据类型
 */
export interface RevenueListPageData {
  records: RevenueRecord[];
  filteredRecords: RevenueRecord[];
  loading: boolean;
  refreshing: boolean;
  hasMore: boolean;
  page: number;
  pageSize: number;
  
  // 筛选条件
  filter: {
    type: RevenueType | '';
    startDate: string;
    endDate: string;
    keyword: string;
  };
  
  // 筛选选项
  typeOptions: Array<{
    label: string;
    value: RevenueType | '';
  }>;
  
  // 统计信息
  stats: {
    totalAmount: number;
    totalCount: number;
  };
  
  // UI状态
  showFilter: boolean;
  selectedRecord: RevenueRecord | null;
}

/**
 * 营收添加页面数据类型
 */
export interface RevenueAddPageData {
  form: {
    amount: string;
    type: RevenueType;
    description: string;
    date: string;
    userId: string;
  };
  typeOptions: Array<{
    label: string;
    value: RevenueType;
  }>;
  loading: boolean;
  mode: 'add' | 'edit';
  editId?: string;
}

/**
 * 营收统计页面数据类型
 */
export interface RevenueStatsPageData {
  loading: boolean;
  stats: {
    totalAmount: number;
    monthlyAmount: number;
    yearlyAmount: number;
    recordCount: number;
    avgAmount: number;
  };
  typeStats: Array<{
    type: RevenueType;
    amount: number;
    count: number;
    percentage: number;
  }>;
  chartData: {
    categories: string[];
    series: number[];
  };
}

