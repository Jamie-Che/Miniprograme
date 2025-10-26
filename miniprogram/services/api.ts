// miniprogram/services/api.ts
// API服务层 - 统一管理所有接口请求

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
 * API 基础配置
 */
const API_BASE_URL = 'https://api.example.com'; // 替换为实际API地址

/**
 * 请求配置
 */
interface RequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
}

/**
 * 统一请求封装
 */
async function request<T>(config: RequestConfig): Promise<T> {
  try {
    const token = wx.getStorageSync('token') || '';
    
    const res = await wx.request({
      url: `${API_BASE_URL}${config.url}`,
      method: config.method || 'GET',
      data: config.data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...config.header
      }
    });

    if (res.statusCode === 200) {
      const data: any = res.data;
      if (data.code === 0) {
        return data.data as T;
      } else {
        throw new Error(data.message || '请求失败');
      }
    } else {
      throw new Error(`HTTP ${res.statusCode}`);
    }
  } catch (error: any) {
    console.error('API请求失败:', error);
    throw error;
  }
}

/**
 * 用户相关API
 */
export const UserAPI = {
  /**
   * 用户登录
   */
  async login(code: string): Promise<{ token: string; userInfo: UserInfo }> {
    return request({
      url: '/user/login',
      method: 'POST',
      data: { code }
    });
  },

  /**
   * 获取用户信息
   */
  async getUserInfo(): Promise<UserInfo> {
    return request({
      url: '/user/info',
      method: 'GET'
    });
  },

  /**
   * 更新用户信息
   */
  async updateUserInfo(data: Partial<UserInfo>): Promise<void> {
    return request({
      url: '/user/update',
      method: 'POST',
      data
    });
  }
};

/**
 * 户号相关API
 */
export const AccountAPI = {
  /**
   * 获取用户绑定的户号列表
   */
  async getAccountList(): Promise<AccountInfo[]> {
    return request({
      url: '/account/list',
      method: 'GET'
    });
  },

  /**
   * 绑定新户号
   */
  async bindAccount(accountNo: string, userName: string, address: string): Promise<AccountInfo> {
    return request({
      url: '/account/bind',
      method: 'POST',
      data: { accountNo, userName, address }
    });
  },

  /**
   * 解绑户号
   */
  async unbindAccount(accountId: string): Promise<void> {
    return request({
      url: '/account/unbind',
      method: 'POST',
      data: { accountId }
    });
  },

  /**
   * 设置默认户号
   */
  async setDefaultAccount(accountId: string): Promise<void> {
    return request({
      url: '/account/setDefault',
      method: 'POST',
      data: { accountId }
    });
  },

  /**
   * 获取户号详情
   */
  async getAccountDetail(accountId: string): Promise<AccountInfo> {
    return request({
      url: `/account/detail/${accountId}`,
      method: 'GET'
    });
  }
};

/**
 * 账单相关API
 */
export const BillAPI = {
  /**
   * 获取账单列表
   */
  async getBillList(accountId: string, page: number = 1, pageSize: number = 10): Promise<{ list: BillInfo[]; total: number }> {
    return request({
      url: '/bill/list',
      method: 'GET',
      data: { accountId, page, pageSize }
    });
  },

  /**
   * 获取当前账单
   */
  async getCurrentBill(accountId: string): Promise<BillInfo | null> {
    return request({
      url: `/bill/current/${accountId}`,
      method: 'GET'
    });
  },

  /**
   * 获取账单详情
   */
  async getBillDetail(billId: string): Promise<BillInfo> {
    return request({
      url: `/bill/detail/${billId}`,
      method: 'GET'
    });
  }
};

/**
 * 缴费相关API
 */
export const PaymentAPI = {
  /**
   * 创建支付订单
   */
  async createPayment(billId: string, amount: number): Promise<{ paymentId: string; prepayId: string }> {
    return request({
      url: '/payment/create',
      method: 'POST',
      data: { billId, amount }
    });
  },

  /**
   * 查询支付结果
   */
  async queryPayment(paymentId: string): Promise<PaymentRecord> {
    return request({
      url: `/payment/query/${paymentId}`,
      method: 'GET'
    });
  },

  /**
   * 获取缴费记录
   */
  async getPaymentHistory(accountId: string, page: number = 1, pageSize: number = 10): Promise<{ list: PaymentRecord[]; total: number }> {
    return request({
      url: '/payment/history',
      method: 'GET',
      data: { accountId, page, pageSize }
    });
  }
};

/**
 * 用水查询相关API
 */
export const UsageAPI = {
  /**
   * 获取用水记录
   */
  async getUsageHistory(accountId: string, startDate?: string, endDate?: string): Promise<UsageRecord[]> {
    return request({
      url: '/usage/history',
      method: 'GET',
      data: { accountId, startDate, endDate }
    });
  },

  /**
   * 获取用水统计
   */
  async getUsageStatistics(accountId: string, year: number): Promise<{ monthly: UsageRecord[]; total: number }> {
    return request({
      url: '/usage/statistics',
      method: 'GET',
      data: { accountId, year }
    });
  }
};

/**
 * 业务办理相关API
 */
export const BusinessAPI = {
  /**
   * 提交业务申请
   */
  async submitApplication(data: Omit<BusinessApplication, 'applicationId' | 'status' | 'applyTime' | 'updateTime'>): Promise<BusinessApplication> {
    return request({
      url: '/business/apply',
      method: 'POST',
      data
    });
  },

  /**
   * 获取业务申请列表
   */
  async getApplicationList(page: number = 1, pageSize: number = 10): Promise<{ list: BusinessApplication[]; total: number }> {
    return request({
      url: '/business/list',
      method: 'GET',
      data: { page, pageSize }
    });
  },

  /**
   * 获取业务申请详情
   */
  async getApplicationDetail(applicationId: string): Promise<BusinessApplication> {
    return request({
      url: `/business/detail/${applicationId}`,
      method: 'GET'
    });
  },

  /**
   * 取消业务申请
   */
  async cancelApplication(applicationId: string): Promise<void> {
    return request({
      url: '/business/cancel',
      method: 'POST',
      data: { applicationId }
    });
  }
};

/**
 * 通知公告相关API
 */
export const NoticeAPI = {
  /**
   * 获取通知列表
   */
  async getNoticeList(type?: string, page: number = 1, pageSize: number = 10): Promise<{ list: Notice[]; total: number }> {
    return request({
      url: '/notice/list',
      method: 'GET',
      data: { type, page, pageSize }
    });
  },

  /**
   * 获取通知详情
   */
  async getNoticeDetail(noticeId: string): Promise<Notice> {
    return request({
      url: `/notice/detail/${noticeId}`,
      method: 'GET'
    });
  }
};

/**
 * 发票相关API
 */
export const InvoiceAPI = {
  /**
   * 申请电子发票
   */
  async applyInvoice(paymentId: string, buyerInfo: { name: string; taxNo?: string }): Promise<Invoice> {
    return request({
      url: '/invoice/apply',
      method: 'POST',
      data: { paymentId, ...buyerInfo }
    });
  },

  /**
   * 获取发票列表
   */
  async getInvoiceList(page: number = 1, pageSize: number = 10): Promise<{ list: Invoice[]; total: number }> {
    return request({
      url: '/invoice/list',
      method: 'GET',
      data: { page, pageSize }
    });
  },

  /**
   * 下载发票PDF
   */
  async downloadInvoice(invoiceId: string): Promise<string> {
    return request({
      url: `/invoice/download/${invoiceId}`,
      method: 'GET'
    });
  }
};

/**
 * 抄表相关API（抄表员端）
 */
export const MeterReadingAPI = {
  /**
   * 获取抄表计划
   */
  async getReadingPlan(period: string): Promise<MeterReadingPlan> {
    return request({
      url: '/meter/plan',
      method: 'GET',
      data: { period }
    });
  },

  /**
   * 获取表册列表
   */
  async getBookList(): Promise<MeterBook[]> {
    return request({
      url: '/meter/books',
      method: 'GET'
    });
  },

  /**
   * 获取表册详情（包含户号列表）
   */
  async getBookDetail(bookId: string): Promise<{ book: MeterBook; records: MeterReadingRecord[] }> {
    return request({
      url: `/meter/book/${bookId}`,
      method: 'GET'
    });
  },

  /**
   * 提交抄表记录
   */
  async submitReading(data: Omit<MeterReadingRecord, 'recordId' | 'readTime'>): Promise<MeterReadingRecord> {
    return request({
      url: '/meter/submit',
      method: 'POST',
      data
    });
  },

  /**
   * 批量上传抄表记录
   */
  async batchUpload(records: MeterReadingRecord[]): Promise<{ success: number; failed: number }> {
    return request({
      url: '/meter/batchUpload',
      method: 'POST',
      data: { records }
    });
  },

  /**
   * 获取抄表统计
   */
  async getStatistics(period: string): Promise<{ total: number; read: number; abnormal: number; verified: number }> {
    return request({
      url: '/meter/statistics',
      method: 'GET',
      data: { period }
    });
  }
};

/**
 * 消息通知相关API
 */
export const MessageAPI = {
  /**
   * 获取消息列表
   */
  async getMessageList(page: number = 1, pageSize: number = 10): Promise<{ list: Message[]; total: number; unreadCount: number }> {
    return request({
      url: '/message/list',
      method: 'GET',
      data: { page, pageSize }
    });
  },

  /**
   * 标记消息已读
   */
  async markAsRead(messageId: string): Promise<void> {
    return request({
      url: '/message/read',
      method: 'POST',
      data: { messageId }
    });
  },

  /**
   * 全部标记已读
   */
  async markAllAsRead(): Promise<void> {
    return request({
      url: '/message/readAll',
      method: 'POST'
    });
  }
};

/**
 * 文件上传API
 */
export const UploadAPI = {
  /**
   * 上传图片
   */
  async uploadImage(filePath: string): Promise<string> {
    const token = wx.getStorageSync('token') || '';
    
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${API_BASE_URL}/upload/image`,
        filePath,
        name: 'file',
        header: {
          'Authorization': `Bearer ${token}`
        },
        success(res) {
          const data = JSON.parse(res.data);
          if (data.code === 0) {
            resolve(data.data.url);
          } else {
            reject(new Error(data.message));
          }
        },
        fail: reject
      });
    });
  }
};

