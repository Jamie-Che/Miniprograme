// 营收数据管理工具函数

import { RevenueRecord, RevenueStats, RevenueQuery, RevenueType, RevenueTypeStats, PageResponse } from '../types/revenue';
import { AppError, ErrorCode, DataError, BusinessError } from '../types/errors';
import { handleError } from './error-handler';

// 本地存储键名
const STORAGE_KEYS = {
  REVENUE_RECORDS: 'revenue_records',
  USER_SETTINGS: 'user_settings'
};

/**
 * 营收数据管理类
 */
export class RevenueManager {
  
  /**
   * 获取所有营收记录
   */
  static async getAllRecords(): Promise<RevenueRecord[]> {
    try {
      const records = wx.getStorageSync(STORAGE_KEYS.REVENUE_RECORDS) || [];
      return records.sort((a: RevenueRecord, b: RevenueRecord) => b.createTime - a.createTime);
    } catch (error) {
      const appError = new DataError('获取营收记录失败', ErrorCode.STORAGE_ERROR);
      handleError(appError, { showToast: false, logError: true });
      throw appError;
    }
  }

  /**
   * 添加营收记录
   */
  static async addRecord(record: Omit<RevenueRecord, 'id' | 'createTime' | 'updateTime'>): Promise<RevenueRecord> {
    try {
      const records = await this.getAllRecords();
      const newRecord: RevenueRecord = {
        ...record,
        id: this.generateId(),
        createTime: Date.now(),
        updateTime: Date.now()
      };
      
      records.unshift(newRecord);
      wx.setStorageSync(STORAGE_KEYS.REVENUE_RECORDS, records);
      return newRecord;
    } catch (error) {
      const appError = new BusinessError('添加营收记录失败', ErrorCode.OPERATION_FAILED);
      handleError(appError);
      throw appError;
    }
  }

  /**
   * 更新营收记录
   */
  static async updateRecord(id: string, updates: Partial<RevenueRecord>): Promise<RevenueRecord> {
    try {
      const records = await this.getAllRecords();
      const index = records.findIndex(record => record.id === id);
      
      if (index === -1) {
        throw new BusinessError('记录不存在', ErrorCode.RECORD_NOT_FOUND);
      }

      records[index] = {
        ...records[index],
        ...updates,
        updateTime: Date.now()
      };

      wx.setStorageSync(STORAGE_KEYS.REVENUE_RECORDS, records);
      return records[index];
    } catch (error) {
      if (error instanceof AppError) {
        handleError(error);
        throw error;
      }
      const appError = new BusinessError('更新营收记录失败', ErrorCode.OPERATION_FAILED);
      handleError(appError);
      throw appError;
    }
  }

  /**
   * 删除营收记录
   */
  static async deleteRecord(id: string): Promise<void> {
    try {
      const records = await this.getAllRecords();
      const record = records.find(r => r.id === id);
      
      if (!record) {
        throw new BusinessError('记录不存在', ErrorCode.RECORD_NOT_FOUND);
      }
      
      const filteredRecords = records.filter(record => record.id !== id);
      wx.setStorageSync(STORAGE_KEYS.REVENUE_RECORDS, filteredRecords);
    } catch (error) {
      if (error instanceof AppError) {
        handleError(error);
        throw error;
      }
      const appError = new BusinessError('删除营收记录失败', ErrorCode.OPERATION_FAILED);
      handleError(appError);
      throw appError;
    }
  }

  /**
   * 查询营收记录
   */
  static async queryRecords(query: RevenueQuery): Promise<PageResponse<RevenueRecord>> {
    try {
      let records = await this.getAllRecords();

      // 按日期筛选
      if (query.startDate) {
        records = records.filter(record => record.date >= query.startDate!);
      }
      if (query.endDate) {
        records = records.filter(record => record.date <= query.endDate!);
      }

      // 按类型筛选
      if (query.type) {
        records = records.filter(record => record.type === query.type);
      }

      // 分页处理
      const page = query.page || 1;
      const pageSize = query.pageSize || 10;
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const list = records.slice(startIndex, endIndex);

      return {
        list,
        total: records.length,
        page,
        pageSize,
        hasMore: endIndex < records.length
      };
    } catch (error) {
      const appError = new DataError('查询营收记录失败', ErrorCode.OPERATION_FAILED);
      handleError(appError, { showToast: false });
      throw appError;
    }
  }

  /**
   * 获取营收统计数据
   */
  static async getStats(): Promise<RevenueStats> {
    try {
      const records = await this.getAllRecords();
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      // 计算总收入
      const totalAmount = records.reduce((sum, record) => sum + record.amount, 0);

      // 计算本月收入
      const monthlyRecords = records.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
      });
      const monthlyAmount = monthlyRecords.reduce((sum, record) => sum + record.amount, 0);

      // 计算本年收入
      const yearlyRecords = records.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getFullYear() === currentYear;
      });
      const yearlyAmount = yearlyRecords.reduce((sum, record) => sum + record.amount, 0);

      // 按类型统计
      const typeStatsMap = new Map<RevenueType, { amount: number; count: number }>();
      
      records.forEach(record => {
        const current = typeStatsMap.get(record.type) || { amount: 0, count: 0 };
        typeStatsMap.set(record.type, {
          amount: current.amount + record.amount,
          count: current.count + 1
        });
      });

      const typeStats: RevenueTypeStats[] = Array.from(typeStatsMap.entries()).map(([type, stats]) => ({
        type,
        amount: stats.amount,
        count: stats.count,
        percentage: totalAmount > 0 ? (stats.amount / totalAmount) * 100 : 0
      }));

      return {
        totalAmount,
        monthlyAmount,
        yearlyAmount,
        recordCount: records.length,
        avgAmount: records.length > 0 ? totalAmount / records.length : 0,
        typeStats
      };
    } catch (error) {
      const appError = new DataError('获取统计数据失败', ErrorCode.OPERATION_FAILED);
      handleError(appError, { showToast: false });
      throw appError;
    }
  }

  /**
   * 生成唯一ID
   */
  private static generateId(): string {
    return `revenue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * 格式化金额显示
 */
export function formatAmount(amount: number): string {
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * 格式化日期显示
 */
export function formatDate(date: string): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * 获取今天的日期字符串
 */
export function getTodayString(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}