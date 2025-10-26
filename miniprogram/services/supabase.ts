// miniprogram/services/supabase.ts
// Supabase 客户端服务

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/supabase';

/**
 * Supabase 客户端实例
 */
let supabaseClient: SupabaseClient | null = null;

/**
 * 获取 Supabase 客户端实例
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    supabaseClient = createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey,
      {
        auth: {
          storage: {
            getItem: (key: string) => {
              return wx.getStorageSync(key);
            },
            setItem: (key: string, value: string) => {
              wx.setStorageSync(key, value);
            },
            removeItem: (key: string) => {
              wx.removeStorageSync(key);
            }
          },
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false
        },
        global: {
          headers: {
            'X-Client-Info': 'supabase-js-miniprogram'
          }
        }
      }
    );
  }
  return supabaseClient;
}

/**
 * 登出并清除客户端
 */
export async function signOut() {
  const client = getSupabaseClient();
  await client.auth.signOut();
  supabaseClient = null;
}

/**
 * 通用查询方法
 */
export class SupabaseService {
  private client: SupabaseClient;

  constructor() {
    this.client = getSupabaseClient();
  }

  /**
   * 查询列表
   */
  async list<T>(
    table: string,
    options?: {
      select?: string;
      filter?: { column: string; operator: string; value: any }[];
      order?: { column: string; ascending?: boolean };
      range?: { from: number; to: number };
    }
  ): Promise<{ data: T[] | null; error: any }> {
    try {
      let query = this.client.from(table).select(options?.select || '*');

      // 添加过滤条件
      if (options?.filter) {
        options.filter.forEach(f => {
          query = (query as any).filter(f.column, f.operator, f.value);
        });
      }

      // 添加排序
      if (options?.order) {
        query = query.order(options.order.column, {
          ascending: options.order.ascending ?? true
        });
      }

      // 添加分页
      if (options?.range) {
        query = query.range(options.range.from, options.range.to);
      }

      const { data, error } = await query;
      return { data: data as T[], error };
    } catch (error) {
      console.error('查询列表失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 查询单条记录
   */
  async getOne<T>(
    table: string,
    id: string,
    idColumn: string = 'id'
  ): Promise<{ data: T | null; error: any }> {
    try {
      const { data, error } = await this.client
        .from(table)
        .select('*')
        .eq(idColumn, id)
        .single();

      return { data: data as T, error };
    } catch (error) {
      console.error('查询单条记录失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 插入数据
   */
  async insert<T>(
    table: string,
    data: Partial<T>
  ): Promise<{ data: T | null; error: any }> {
    try {
      const { data: insertedData, error } = await this.client
        .from(table)
        .insert(data)
        .select()
        .single();

      return { data: insertedData as T, error };
    } catch (error) {
      console.error('插入数据失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 更新数据
   */
  async update<T>(
    table: string,
    id: string,
    data: Partial<T>,
    idColumn: string = 'id'
  ): Promise<{ data: T | null; error: any }> {
    try {
      const { data: updatedData, error } = await this.client
        .from(table)
        .update(data)
        .eq(idColumn, id)
        .select()
        .single();

      return { data: updatedData as T, error };
    } catch (error) {
      console.error('更新数据失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 删除数据
   */
  async delete(
    table: string,
    id: string,
    idColumn: string = 'id'
  ): Promise<{ error: any }> {
    try {
      const { error } = await this.client
        .from(table)
        .delete()
        .eq(idColumn, id);

      return { error };
    } catch (error) {
      console.error('删除数据失败:', error);
      return { error };
    }
  }

  /**
   * 执行 RPC 调用
   */
  async rpc<T>(
    functionName: string,
    params?: any
  ): Promise<{ data: T | null; error: any }> {
    try {
      const { data, error } = await this.client.rpc(functionName, params);
      return { data: data as T, error };
    } catch (error) {
      console.error('RPC 调用失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 上传文件到 Storage
   */
  async uploadFile(
    bucket: string,
    path: string,
    file: any
  ): Promise<{ data: any; error: any }> {
    try {
      const { data, error } = await this.client.storage
        .from(bucket)
        .upload(path, file);

      return { data, error };
    } catch (error) {
      console.error('上传文件失败:', error);
      return { data: null, error };
    }
  }

  /**
   * 获取文件公开 URL
   */
  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }
}

/**
 * 导出单例实例
 */
export const supabaseService = new SupabaseService();

