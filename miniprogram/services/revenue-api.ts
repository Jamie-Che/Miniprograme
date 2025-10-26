// miniprogram/services/revenue-api.ts
// 营收管理 API（基于 Supabase）

import { supabaseService, getSupabaseClient } from './supabase';
import { SUPABASE_TABLES } from '../config/supabase';
import { RevenueRecord } from '../types/revenue';

/**
 * 错误处理辅助函数
 */
function handleError(error: any, defaultMessage: string): never {
  console.error(defaultMessage, error);
  throw new Error(error?.message || defaultMessage);
}

/**
 * 营收管理 API
 */
export const RevenueAPI = {
  /**
   * 添加营收记录
   */
  async addRecord(data: {
    amount: number;
    category: string;
    date: string;
    description?: string;
    tags?: string[];
  }): Promise<RevenueRecord> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { data: record, error } = await supabaseService.insert<any>(
        SUPABASE_TABLES.REVENUE_RECORDS,
        {
          user_id: user.id,
          amount: data.amount,
          category: data.category,
          date: data.date,
          description: data.description,
          tags: data.tags
        }
      );

      if (error) {
        handleError(error, '添加营收记录失败');
      }

      // 转换为前端类型
      return {
        id: record.id,
        amount: record.amount,
        type: record.category as any,
        date: record.date,
        description: record.description,
        userId: record.user_id,
        createTime: new Date(record.created_at).getTime(),
        updateTime: new Date(record.updated_at).getTime()
      };
    } catch (error) {
      handleError(error, '添加营收记录失败');
    }
  },

  /**
   * 获取营收记录列表
   */
  async getRecordList(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: RevenueRecord[]; total: number }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const page = params.page || 1;
      const pageSize = params.pageSize || 10;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const filters: any[] = [
        { column: 'user_id', operator: 'eq', value: user.id }
      ];

      if (params.startDate) {
        filters.push({ column: 'date', operator: 'gte', value: params.startDate });
      }
      if (params.endDate) {
        filters.push({ column: 'date', operator: 'lte', value: params.endDate });
      }
      if (params.category) {
        filters.push({ column: 'category', operator: 'eq', value: params.category });
      }

      const { data, error } = await supabaseService.list<any>(
        SUPABASE_TABLES.REVENUE_RECORDS,
        {
          filter: filters,
          order: { column: 'date', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取营收记录列表失败');
      }

      // 获取总数
      let countQuery = client
        .from(SUPABASE_TABLES.REVENUE_RECORDS)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      if (params.startDate) {
        countQuery = countQuery.gte('date', params.startDate);
      }
      if (params.endDate) {
        countQuery = countQuery.lte('date', params.endDate);
      }
      if (params.category) {
        countQuery = countQuery.eq('category', params.category);
      }

      const { count } = await countQuery;

      // 转换为前端类型
      const list = (data || []).map(record => ({
        id: record.id,
        amount: record.amount,
        type: record.category as any,
        date: record.date,
        description: record.description,
        userId: record.user_id,
        createTime: new Date(record.created_at).getTime(),
        updateTime: new Date(record.updated_at).getTime()
      }));

      return {
        list,
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取营收记录列表失败');
    }
  },

  /**
   * 获取营收记录详情
   */
  async getRecordDetail(id: string): Promise<RevenueRecord> {
    try {
      const { data, error } = await supabaseService.getOne<any>(
        SUPABASE_TABLES.REVENUE_RECORDS,
        id,
        'id'
      );

      if (error) {
        handleError(error, '获取营收记录详情失败');
      }

      // 转换为前端类型
      return {
        id: data.id,
        amount: data.amount,
        type: data.category as any,
        date: data.date,
        description: data.description,
        userId: data.user_id,
        createTime: new Date(data.created_at).getTime(),
        updateTime: new Date(data.updated_at).getTime()
      };
    } catch (error) {
      handleError(error, '获取营收记录详情失败');
    }
  },

  /**
   * 更新营收记录
   */
  async updateRecord(id: string, data: {
    amount?: number;
    category?: string;
    date?: string;
    description?: string;
    tags?: string[];
  }): Promise<RevenueRecord> {
    try {
      const updateData: any = {};
      if (data.amount !== undefined) updateData.amount = data.amount;
      if (data.category !== undefined) updateData.category = data.category;
      if (data.date !== undefined) updateData.date = data.date;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.tags !== undefined) updateData.tags = data.tags;

      const { data: record, error } = await supabaseService.update<any>(
        SUPABASE_TABLES.REVENUE_RECORDS,
        id,
        updateData,
        'id'
      );

      if (error) {
        handleError(error, '更新营收记录失败');
      }

      // 转换为前端类型
      return {
        id: record.id,
        amount: record.amount,
        type: record.category as any,
        date: record.date,
        description: record.description,
        userId: record.user_id,
        createTime: new Date(record.created_at).getTime(),
        updateTime: new Date(record.updated_at).getTime()
      };
    } catch (error) {
      handleError(error, '更新营收记录失败');
    }
  },

  /**
   * 删除营收记录
   */
  async deleteRecord(id: string): Promise<void> {
    try {
      const { error } = await supabaseService.delete(
        SUPABASE_TABLES.REVENUE_RECORDS,
        id,
        'id'
      );

      if (error) {
        handleError(error, '删除营收记录失败');
      }
    } catch (error) {
      handleError(error, '删除营收记录失败');
    }
  },

  /**
   * 获取营收统计
   */
  async getStatistics(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalAmount: number;
    monthlyAmount: number;
    yearlyAmount: number;
    recordCount: number;
    avgAmount: number;
    categoryStats: Array<{
      category: string;
      amount: number;
      count: number;
      percentage: number;
    }>;
  }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      // 获取所有记录进行统计
      let query = client
        .from(SUPABASE_TABLES.REVENUE_RECORDS)
        .select('*')
        .eq('user_id', user.id);

      if (params?.startDate) {
        query = query.gte('date', params.startDate);
      }
      if (params?.endDate) {
        query = query.lte('date', params.endDate);
      }

      const { data: records, error } = await query;

      if (error) {
        handleError(error, '获取营收统计失败');
      }

      const recordList = records || [];
      const totalAmount = recordList.reduce((sum, r) => sum + r.amount, 0);
      const recordCount = recordList.length;
      const avgAmount = recordCount > 0 ? totalAmount / recordCount : 0;

      // 计算本月收入
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const monthlyAmount = recordList
        .filter(r => r.date >= monthStart)
        .reduce((sum, r) => sum + r.amount, 0);

      // 计算本年收入
      const yearStart = `${now.getFullYear()}-01-01`;
      const yearlyAmount = recordList
        .filter(r => r.date >= yearStart)
        .reduce((sum, r) => sum + r.amount, 0);

      // 按类别统计
      const categoryMap = new Map<string, { amount: number; count: number }>();
      recordList.forEach(r => {
        const category = r.category || 'other';
        const stats = categoryMap.get(category) || { amount: 0, count: 0 };
        stats.amount += r.amount;
        stats.count += 1;
        categoryMap.set(category, stats);
      });

      const categoryStats = Array.from(categoryMap.entries()).map(([category, stats]) => ({
        category,
        amount: stats.amount,
        count: stats.count,
        percentage: totalAmount > 0 ? (stats.amount / totalAmount) * 100 : 0
      }));

      return {
        totalAmount,
        monthlyAmount,
        yearlyAmount,
        recordCount,
        avgAmount,
        categoryStats
      };
    } catch (error) {
      handleError(error, '获取营收统计失败');
    }
  },

  /**
   * 批量导入营收记录
   */
  async batchImport(records: Array<{
    amount: number;
    category: string;
    date: string;
    description?: string;
    tags?: string[];
  }>): Promise<{ success: number; failed: number }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const recordsWithUserId = records.map(r => ({
        user_id: user.id,
        amount: r.amount,
        category: r.category,
        date: r.date,
        description: r.description,
        tags: r.tags
      }));

      const { data, error } = await client
        .from(SUPABASE_TABLES.REVENUE_RECORDS)
        .insert(recordsWithUserId)
        .select();

      if (error) {
        console.error('批量导入部分失败:', error);
        return {
          success: 0,
          failed: records.length
        };
      }

      return {
        success: data?.length || 0,
        failed: records.length - (data?.length || 0)
      };
    } catch (error) {
      handleError(error, '批量导入营收记录失败');
    }
  },

  /**
   * 导出营收记录（获取所有数据用于导出）
   */
  async exportRecords(params?: {
    startDate?: string;
    endDate?: string;
    category?: string;
  }): Promise<RevenueRecord[]> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      let query = client
        .from(SUPABASE_TABLES.REVENUE_RECORDS)
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (params?.startDate) {
        query = query.gte('date', params.startDate);
      }
      if (params?.endDate) {
        query = query.lte('date', params.endDate);
      }
      if (params?.category) {
        query = query.eq('category', params.category);
      }

      const { data, error } = await query;

      if (error) {
        handleError(error, '导出营收记录失败');
      }

      // 转换为前端类型
      return (data || []).map(record => ({
        id: record.id,
        amount: record.amount,
        type: record.category as any,
        date: record.date,
        description: record.description,
        userId: record.user_id,
        createTime: new Date(record.created_at).getTime(),
        updateTime: new Date(record.updated_at).getTime()
      }));
    } catch (error) {
      handleError(error, '导出营收记录失败');
    }
  }
};

