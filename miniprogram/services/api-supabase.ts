// miniprogram/services/api-supabase.ts
// 基于 Supabase 的 API 服务层

import { supabaseService, getSupabaseClient } from './supabase';
import { SUPABASE_TABLES } from '../config/supabase';
import { 
  UserInfo, 
  AccountInfo, 
  BillInfo, 
  PaymentRecord, 
  UsageRecord,
  BusinessApplication,
  Notice,
  Invoice,
  MeterReadingRecord,
  MeterBook,
  MeterReadingPlan,
  Message
} from '../types/water-system';

/**
 * 错误处理辅助函数
 */
function handleError(error: any, defaultMessage: string): never {
  console.error(defaultMessage, error);
  throw new Error(error?.message || defaultMessage);
}

/**
 * 用户相关 API
 */
export const UserAPI = {
  /**
   * 使用微信 code 登录
   */
  async login(code: string): Promise<{ token: string; userInfo: UserInfo }> {
    try {
      // 调用 Supabase Edge Function 进行微信登录
      const { data, error } = await supabaseService.rpc('wechat_login', { code });
      
      if (error) {
        handleError(error, '登录失败');
      }

      // 保存 token
      if (data.token) {
        wx.setStorageSync('token', data.token);
      }

      return data;
    } catch (error) {
      handleError(error, '登录失败');
    }
  },

  /**
   * 获取用户信息
   */
  async getUserInfo(): Promise<UserInfo> {
    try {
      const client = getSupabaseClient();
      const { data: { user }, error } = await client.auth.getUser();
      
      if (error) {
        handleError(error, '获取用户信息失败');
      }

      // 从 users 表获取完整用户信息
      const { data: userInfo, error: queryError } = await supabaseService.getOne<UserInfo>(
        SUPABASE_TABLES.USERS,
        user!.id,
        'user_id'
      );

      if (queryError) {
        handleError(queryError, '获取用户详情失败');
      }

      return userInfo!;
    } catch (error) {
      handleError(error, '获取用户信息失败');
    }
  },

  /**
   * 更新用户信息
   */
  async updateUserInfo(data: Partial<UserInfo>): Promise<void> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { error } = await supabaseService.update<UserInfo>(
        SUPABASE_TABLES.USERS,
        user.id,
        data,
        'user_id'
      );

      if (error) {
        handleError(error, '更新用户信息失败');
      }
    } catch (error) {
      handleError(error, '更新用户信息失败');
    }
  }
};

/**
 * 户号相关 API
 */
export const AccountAPI = {
  /**
   * 获取用户绑定的户号列表
   */
  async getAccountList(): Promise<AccountInfo[]> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { data, error } = await supabaseService.list<AccountInfo>(
        SUPABASE_TABLES.ACCOUNTS,
        {
          filter: [{ column: 'user_id', operator: 'eq', value: user.id }],
          order: { column: 'is_default', ascending: false }
        }
      );

      if (error) {
        handleError(error, '获取户号列表失败');
      }

      return data || [];
    } catch (error) {
      handleError(error, '获取户号列表失败');
    }
  },

  /**
   * 绑定新户号
   */
  async bindAccount(accountNo: string, userName: string, address: string): Promise<AccountInfo> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { data, error } = await supabaseService.insert<AccountInfo>(
        SUPABASE_TABLES.ACCOUNTS,
        {
          user_id: user.id,
          account_no: accountNo,
          user_name: userName,
          address,
          status: 'active',
          is_default: false
        } as any
      );

      if (error) {
        handleError(error, '绑定户号失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '绑定户号失败');
    }
  },

  /**
   * 解绑户号
   */
  async unbindAccount(accountId: string): Promise<void> {
    try {
      const { error } = await supabaseService.delete(
        SUPABASE_TABLES.ACCOUNTS,
        accountId,
        'account_id'
      );

      if (error) {
        handleError(error, '解绑户号失败');
      }
    } catch (error) {
      handleError(error, '解绑户号失败');
    }
  },

  /**
   * 设置默认户号
   */
  async setDefaultAccount(accountId: string): Promise<void> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      // 调用 RPC 函数来设置默认户号（需要在 Supabase 中创建此函数）
      const { error } = await supabaseService.rpc('set_default_account', {
        p_user_id: user.id,
        p_account_id: accountId
      });

      if (error) {
        handleError(error, '设置默认户号失败');
      }
    } catch (error) {
      handleError(error, '设置默认户号失败');
    }
  },

  /**
   * 获取户号详情
   */
  async getAccountDetail(accountId: string): Promise<AccountInfo> {
    try {
      const { data, error } = await supabaseService.getOne<AccountInfo>(
        SUPABASE_TABLES.ACCOUNTS,
        accountId,
        'account_id'
      );

      if (error) {
        handleError(error, '获取户号详情失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '获取户号详情失败');
    }
  }
};

/**
 * 账单相关 API
 */
export const BillAPI = {
  /**
   * 获取账单列表
   */
  async getBillList(
    accountId: string, 
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: BillInfo[]; total: number }> {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabaseService.list<BillInfo>(
        SUPABASE_TABLES.BILLS,
        {
          filter: [{ column: 'account_id', operator: 'eq', value: accountId }],
          order: { column: 'billing_date', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取账单列表失败');
      }

      // 获取总数
      const client = getSupabaseClient();
      const { count } = await client
        .from(SUPABASE_TABLES.BILLS)
        .select('*', { count: 'exact', head: true })
        .eq('account_id', accountId);

      return {
        list: data || [],
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取账单列表失败');
    }
  },

  /**
   * 获取当前账单
   */
  async getCurrentBill(accountId: string): Promise<BillInfo | null> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from(SUPABASE_TABLES.BILLS)
        .select('*')
        .eq('account_id', accountId)
        .eq('status', 'unpaid')
        .order('billing_date', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        handleError(error, '获取当前账单失败');
      }

      return data as BillInfo | null;
    } catch (error) {
      handleError(error, '获取当前账单失败');
    }
  },

  /**
   * 获取账单详情
   */
  async getBillDetail(billId: string): Promise<BillInfo> {
    try {
      const { data, error } = await supabaseService.getOne<BillInfo>(
        SUPABASE_TABLES.BILLS,
        billId,
        'bill_id'
      );

      if (error) {
        handleError(error, '获取账单详情失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '获取账单详情失败');
    }
  }
};

/**
 * 缴费相关 API
 */
export const PaymentAPI = {
  /**
   * 创建支付订单
   */
  async createPayment(billId: string, amount: number): Promise<{ paymentId: string; prepayId: string }> {
    try {
      const { data, error } = await supabaseService.rpc('create_payment', {
        p_bill_id: billId,
        p_amount: amount
      });

      if (error) {
        handleError(error, '创建支付订单失败');
      }

      return data;
    } catch (error) {
      handleError(error, '创建支付订单失败');
    }
  },

  /**
   * 查询支付结果
   */
  async queryPayment(paymentId: string): Promise<PaymentRecord> {
    try {
      const { data, error } = await supabaseService.getOne<PaymentRecord>(
        SUPABASE_TABLES.PAYMENTS,
        paymentId,
        'payment_id'
      );

      if (error) {
        handleError(error, '查询支付结果失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '查询支付结果失败');
    }
  },

  /**
   * 获取缴费记录
   */
  async getPaymentHistory(
    accountId: string, 
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: PaymentRecord[]; total: number }> {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabaseService.list<PaymentRecord>(
        SUPABASE_TABLES.PAYMENTS,
        {
          filter: [{ column: 'account_id', operator: 'eq', value: accountId }],
          order: { column: 'payment_time', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取缴费记录失败');
      }

      // 获取总数
      const client = getSupabaseClient();
      const { count } = await client
        .from(SUPABASE_TABLES.PAYMENTS)
        .select('*', { count: 'exact', head: true })
        .eq('account_id', accountId);

      return {
        list: data || [],
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取缴费记录失败');
    }
  }
};

/**
 * 用水查询相关 API
 */
export const UsageAPI = {
  /**
   * 获取用水记录
   */
  async getUsageHistory(accountId: string, startDate?: string, endDate?: string): Promise<UsageRecord[]> {
    try {
      const filters = [{ column: 'account_id', operator: 'eq', value: accountId }];
      
      if (startDate) {
        filters.push({ column: 'usage_date', operator: 'gte', value: startDate });
      }
      if (endDate) {
        filters.push({ column: 'usage_date', operator: 'lte', value: endDate });
      }

      const { data, error } = await supabaseService.list<UsageRecord>(
        SUPABASE_TABLES.USAGE_RECORDS,
        {
          filter: filters,
          order: { column: 'usage_date', ascending: false }
        }
      );

      if (error) {
        handleError(error, '获取用水记录失败');
      }

      return data || [];
    } catch (error) {
      handleError(error, '获取用水记录失败');
    }
  },

  /**
   * 获取用水统计
   */
  async getUsageStatistics(accountId: string, year: number): Promise<{ monthly: UsageRecord[]; total: number }> {
    try {
      const { data, error } = await supabaseService.rpc('get_usage_statistics', {
        p_account_id: accountId,
        p_year: year
      });

      if (error) {
        handleError(error, '获取用水统计失败');
      }

      return data;
    } catch (error) {
      handleError(error, '获取用水统计失败');
    }
  }
};

/**
 * 业务办理相关 API
 */
export const BusinessAPI = {
  /**
   * 提交业务申请
   */
  async submitApplication(
    data: Omit<BusinessApplication, 'applicationId' | 'status' | 'applyTime' | 'updateTime'>
  ): Promise<BusinessApplication> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { data: application, error } = await supabaseService.insert<BusinessApplication>(
        SUPABASE_TABLES.BUSINESS_APPLICATIONS,
        {
          ...data,
          user_id: user.id,
          status: 'pending'
        } as any
      );

      if (error) {
        handleError(error, '提交业务申请失败');
      }

      return application!;
    } catch (error) {
      handleError(error, '提交业务申请失败');
    }
  },

  /**
   * 获取业务申请列表
   */
  async getApplicationList(
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: BusinessApplication[]; total: number }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabaseService.list<BusinessApplication>(
        SUPABASE_TABLES.BUSINESS_APPLICATIONS,
        {
          filter: [{ column: 'user_id', operator: 'eq', value: user.id }],
          order: { column: 'apply_time', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取业务申请列表失败');
      }

      // 获取总数
      const { count } = await client
        .from(SUPABASE_TABLES.BUSINESS_APPLICATIONS)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      return {
        list: data || [],
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取业务申请列表失败');
    }
  },

  /**
   * 获取业务申请详情
   */
  async getApplicationDetail(applicationId: string): Promise<BusinessApplication> {
    try {
      const { data, error } = await supabaseService.getOne<BusinessApplication>(
        SUPABASE_TABLES.BUSINESS_APPLICATIONS,
        applicationId,
        'application_id'
      );

      if (error) {
        handleError(error, '获取业务申请详情失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '获取业务申请详情失败');
    }
  },

  /**
   * 取消业务申请
   */
  async cancelApplication(applicationId: string): Promise<void> {
    try {
      const { error } = await supabaseService.update<BusinessApplication>(
        SUPABASE_TABLES.BUSINESS_APPLICATIONS,
        applicationId,
        { status: 'cancelled' } as any,
        'application_id'
      );

      if (error) {
        handleError(error, '取消业务申请失败');
      }
    } catch (error) {
      handleError(error, '取消业务申请失败');
    }
  }
};

/**
 * 通知公告相关 API
 */
export const NoticeAPI = {
  /**
   * 获取通知列表
   */
  async getNoticeList(
    type?: string, 
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: Notice[]; total: number }> {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const filters: any[] = [];
      if (type) {
        filters.push({ column: 'type', operator: 'eq', value: type });
      }

      const { data, error } = await supabaseService.list<Notice>(
        SUPABASE_TABLES.NOTICES,
        {
          filter: filters,
          order: { column: 'publish_time', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取通知列表失败');
      }

      // 获取总数
      const client = getSupabaseClient();
      let countQuery = client
        .from(SUPABASE_TABLES.NOTICES)
        .select('*', { count: 'exact', head: true });
      
      if (type) {
        countQuery = countQuery.eq('type', type);
      }

      const { count } = await countQuery;

      return {
        list: data || [],
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取通知列表失败');
    }
  },

  /**
   * 获取通知详情
   */
  async getNoticeDetail(noticeId: string): Promise<Notice> {
    try {
      const { data, error } = await supabaseService.getOne<Notice>(
        SUPABASE_TABLES.NOTICES,
        noticeId,
        'notice_id'
      );

      if (error) {
        handleError(error, '获取通知详情失败');
      }

      return data!;
    } catch (error) {
      handleError(error, '获取通知详情失败');
    }
  }
};

/**
 * 发票相关 API
 */
export const InvoiceAPI = {
  /**
   * 申请电子发票
   */
  async applyInvoice(
    paymentId: string, 
    buyerInfo: { name: string; taxNo?: string }
  ): Promise<Invoice> {
    try {
      const { data, error } = await supabaseService.rpc('apply_invoice', {
        p_payment_id: paymentId,
        p_buyer_name: buyerInfo.name,
        p_buyer_tax_no: buyerInfo.taxNo
      });

      if (error) {
        handleError(error, '申请电子发票失败');
      }

      return data;
    } catch (error) {
      handleError(error, '申请电子发票失败');
    }
  },

  /**
   * 获取发票列表
   */
  async getInvoiceList(
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: Invoice[]; total: number }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabaseService.list<Invoice>(
        SUPABASE_TABLES.INVOICES,
        {
          filter: [{ column: 'user_id', operator: 'eq', value: user.id }],
          order: { column: 'apply_time', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取发票列表失败');
      }

      // 获取总数
      const { count } = await client
        .from(SUPABASE_TABLES.INVOICES)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      return {
        list: data || [],
        total: count || 0
      };
    } catch (error) {
      handleError(error, '获取发票列表失败');
    }
  },

  /**
   * 下载发票 PDF
   */
  async downloadInvoice(invoiceId: string): Promise<string> {
    try {
      const { data, error } = await supabaseService.rpc('get_invoice_pdf_url', {
        p_invoice_id: invoiceId
      });

      if (error) {
        handleError(error, '下载发票失败');
      }

      return data;
    } catch (error) {
      handleError(error, '下载发票失败');
    }
  }
};

/**
 * 抄表相关 API（抄表员端）
 */
export const MeterReadingAPI = {
  /**
   * 获取抄表计划
   */
  async getReadingPlan(period: string): Promise<MeterReadingPlan> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from(SUPABASE_TABLES.METER_PLANS)
        .select('*')
        .eq('period', period)
        .single();

      if (error) {
        handleError(error, '获取抄表计划失败');
      }

      return data as MeterReadingPlan;
    } catch (error) {
      handleError(error, '获取抄表计划失败');
    }
  },

  /**
   * 获取表册列表
   */
  async getBookList(): Promise<MeterBook[]> {
    try {
      const { data, error } = await supabaseService.list<MeterBook>(
        SUPABASE_TABLES.METER_BOOKS,
        {
          order: { column: 'book_name', ascending: true }
        }
      );

      if (error) {
        handleError(error, '获取表册列表失败');
      }

      return data || [];
    } catch (error) {
      handleError(error, '获取表册列表失败');
    }
  },

  /**
   * 获取表册详情（包含户号列表）
   */
  async getBookDetail(bookId: string): Promise<{ book: MeterBook; records: MeterReadingRecord[] }> {
    try {
      const { data, error } = await supabaseService.rpc('get_book_detail', {
        p_book_id: bookId
      });

      if (error) {
        handleError(error, '获取表册详情失败');
      }

      return data;
    } catch (error) {
      handleError(error, '获取表册详情失败');
    }
  },

  /**
   * 提交抄表记录
   */
  async submitReading(
    data: Omit<MeterReadingRecord, 'recordId' | 'readTime'>
  ): Promise<MeterReadingRecord> {
    try {
      const { data: record, error } = await supabaseService.insert<MeterReadingRecord>(
        SUPABASE_TABLES.METER_READINGS,
        data as any
      );

      if (error) {
        handleError(error, '提交抄表记录失败');
      }

      return record!;
    } catch (error) {
      handleError(error, '提交抄表记录失败');
    }
  },

  /**
   * 批量上传抄表记录
   */
  async batchUpload(records: MeterReadingRecord[]): Promise<{ success: number; failed: number }> {
    try {
      const { data, error } = await supabaseService.rpc('batch_upload_readings', {
        p_records: records
      });

      if (error) {
        handleError(error, '批量上传抄表记录失败');
      }

      return data;
    } catch (error) {
      handleError(error, '批量上传抄表记录失败');
    }
  },

  /**
   * 获取抄表统计
   */
  async getStatistics(period: string): Promise<{ total: number; read: number; abnormal: number; verified: number }> {
    try {
      const { data, error } = await supabaseService.rpc('get_reading_statistics', {
        p_period: period
      });

      if (error) {
        handleError(error, '获取抄表统计失败');
      }

      return data;
    } catch (error) {
      handleError(error, '获取抄表统计失败');
    }
  }
};

/**
 * 消息通知相关 API
 */
export const MessageAPI = {
  /**
   * 获取消息列表
   */
  async getMessageList(
    page: number = 1, 
    pageSize: number = 10
  ): Promise<{ list: Message[]; total: number; unreadCount: number }> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error } = await supabaseService.list<Message>(
        SUPABASE_TABLES.MESSAGES,
        {
          filter: [{ column: 'user_id', operator: 'eq', value: user.id }],
          order: { column: 'send_time', ascending: false },
          range: { from, to }
        }
      );

      if (error) {
        handleError(error, '获取消息列表失败');
      }

      // 获取总数和未读数
      const { count: total } = await client
        .from(SUPABASE_TABLES.MESSAGES)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      const { count: unreadCount } = await client
        .from(SUPABASE_TABLES.MESSAGES)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      return {
        list: data || [],
        total: total || 0,
        unreadCount: unreadCount || 0
      };
    } catch (error) {
      handleError(error, '获取消息列表失败');
    }
  },

  /**
   * 标记消息已读
   */
  async markAsRead(messageId: string): Promise<void> {
    try {
      const { error } = await supabaseService.update<Message>(
        SUPABASE_TABLES.MESSAGES,
        messageId,
        { is_read: true, read_time: new Date().toISOString() } as any,
        'message_id'
      );

      if (error) {
        handleError(error, '标记消息已读失败');
      }
    } catch (error) {
      handleError(error, '标记消息已读失败');
    }
  },

  /**
   * 全部标记已读
   */
  async markAllAsRead(): Promise<void> {
    try {
      const client = getSupabaseClient();
      const { data: { user } } = await client.auth.getUser();
      
      if (!user) {
        throw new Error('未登录');
      }

      const { error } = await supabaseService.rpc('mark_all_messages_read', {
        p_user_id: user.id
      });

      if (error) {
        handleError(error, '全部标记已读失败');
      }
    } catch (error) {
      handleError(error, '全部标记已读失败');
    }
  }
};

/**
 * 文件上传 API
 */
export const UploadAPI = {
  /**
   * 上传图片到 Supabase Storage
   */
  async uploadImage(filePath: string): Promise<string> {
    try {
      // 读取文件
      const fs = wx.getFileSystemManager();
      const fileData = fs.readFileSync(filePath);

      // 生成文件名
      const timestamp = Date.now();
      const ext = filePath.split('.').pop();
      const fileName = `${timestamp}.${ext}`;
      const storagePath = `images/${fileName}`;

      // 上传到 Supabase Storage
      const { data, error } = await supabaseService.uploadFile(
        'uploads',
        storagePath,
        fileData
      );

      if (error) {
        handleError(error, '上传图片失败');
      }

      // 获取公开 URL
      const publicUrl = supabaseService.getPublicUrl('uploads', storagePath);
      return publicUrl;
    } catch (error) {
      handleError(error, '上传图片失败');
    }
  }
};

