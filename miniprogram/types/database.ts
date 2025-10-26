// miniprogram/types/database.ts
// Supabase 数据库类型定义

/**
 * 数据库表类型定义
 */
export interface Database {
  public: {
    Tables: {
      // 用户表
      users: {
        Row: {
          user_id: string;
          open_id: string;
          union_id?: string;
          nickname?: string;
          avatar_url?: string;
          phone?: string;
          email?: string;
          role: 'user' | 'meter_reader' | 'admin';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'user_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };

      // 户号表
      accounts: {
        Row: {
          account_id: string;
          user_id: string;
          account_no: string;
          user_name: string;
          address: string;
          meter_no?: string;
          status: 'active' | 'inactive' | 'suspended';
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['accounts']['Row'], 'account_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['accounts']['Insert']>;
      };

      // 账单表
      bills: {
        Row: {
          bill_id: string;
          account_id: string;
          billing_period: string;
          billing_date: string;
          due_date: string;
          previous_reading: number;
          current_reading: number;
          usage_amount: number;
          unit_price: number;
          water_fee: number;
          sewage_fee: number;
          other_fee: number;
          total_amount: number;
          status: 'unpaid' | 'paid' | 'overdue' | 'cancelled';
          paid_at?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bills']['Row'], 'bill_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['bills']['Insert']>;
      };

      // 缴费记录表
      payment_records: {
        Row: {
          payment_id: string;
          account_id: string;
          bill_id: string;
          amount: number;
          payment_method: 'wechat' | 'alipay' | 'bank' | 'cash';
          payment_time: string;
          transaction_id?: string;
          status: 'pending' | 'success' | 'failed' | 'refunded';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['payment_records']['Row'], 'payment_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['payment_records']['Insert']>;
      };

      // 用水记录表
      usage_records: {
        Row: {
          record_id: string;
          account_id: string;
          usage_date: string;
          usage_amount: number;
          meter_reading: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['usage_records']['Row'], 'record_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['usage_records']['Insert']>;
      };

      // 业务申请表
      business_applications: {
        Row: {
          application_id: string;
          user_id: string;
          account_id?: string;
          business_type: string;
          title: string;
          description: string;
          attachments?: string[];
          status: 'pending' | 'processing' | 'approved' | 'rejected' | 'cancelled';
          apply_time: string;
          update_time: string;
          process_time?: string;
          process_result?: string;
          handler_id?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['business_applications']['Row'], 'application_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['business_applications']['Insert']>;
      };

      // 通知公告表
      notices: {
        Row: {
          notice_id: string;
          type: 'system' | 'service' | 'announcement' | 'maintenance';
          title: string;
          content: string;
          publish_time: string;
          is_important: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['notices']['Row'], 'notice_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['notices']['Insert']>;
      };

      // 发票表
      invoices: {
        Row: {
          invoice_id: string;
          user_id: string;
          payment_id: string;
          invoice_no: string;
          invoice_code: string;
          buyer_name: string;
          buyer_tax_no?: string;
          amount: number;
          invoice_type: 'electronic' | 'paper';
          pdf_url?: string;
          status: 'pending' | 'issued' | 'cancelled';
          apply_time: string;
          issue_time?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['invoices']['Row'], 'invoice_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['invoices']['Insert']>;
      };

      // 表册表
      meter_books: {
        Row: {
          book_id: string;
          book_code: string;
          book_name: string;
          area: string;
          reader_id?: string;
          total_accounts: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['meter_books']['Row'], 'book_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['meter_books']['Insert']>;
      };

      // 抄表记录表
      meter_reading_records: {
        Row: {
          record_id: string;
          book_id: string;
          account_id: string;
          period: string;
          previous_reading: number;
          current_reading: number;
          usage_amount: number;
          read_time: string;
          reader_id: string;
          photo_url?: string;
          is_abnormal: boolean;
          abnormal_reason?: string;
          is_verified: boolean;
          verified_by?: string;
          verified_at?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['meter_reading_records']['Row'], 'record_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['meter_reading_records']['Insert']>;
      };

      // 抄表计划表
      meter_reading_plans: {
        Row: {
          plan_id: string;
          period: string;
          start_date: string;
          end_date: string;
          total_books: number;
          completed_books: number;
          total_accounts: number;
          read_accounts: number;
          abnormal_count: number;
          status: 'pending' | 'in_progress' | 'completed';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['meter_reading_plans']['Row'], 'plan_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['meter_reading_plans']['Insert']>;
      };

      // 消息表
      messages: {
        Row: {
          message_id: string;
          user_id: string;
          type: 'system' | 'bill' | 'payment' | 'business' | 'notice';
          title: string;
          content: string;
          related_id?: string;
          is_read: boolean;
          read_time?: string;
          send_time: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'message_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['messages']['Insert']>;
      };

      // 营收记录表
      revenue_records: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          amount: number;
          category: string;
          description?: string;
          tags?: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['revenue_records']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['revenue_records']['Insert']>;
      };
    };

    Views: {
      [_ in never]: never;
    };

    Functions: {
      // 微信登录
      wechat_login: {
        Args: { code: string };
        Returns: { token: string; userInfo: any };
      };

      // 设置默认户号
      set_default_account: {
        Args: { p_user_id: string; p_account_id: string };
        Returns: void;
      };

      // 创建支付订单
      create_payment: {
        Args: { p_bill_id: string; p_amount: number };
        Returns: { paymentId: string; prepayId: string };
      };

      // 获取用水统计
      get_usage_statistics: {
        Args: { p_account_id: string; p_year: number };
        Returns: { monthly: any[]; total: number };
      };

      // 申请电子发票
      apply_invoice: {
        Args: { p_payment_id: string; p_buyer_name: string; p_buyer_tax_no?: string };
        Returns: any;
      };

      // 获取发票 PDF URL
      get_invoice_pdf_url: {
        Args: { p_invoice_id: string };
        Returns: string;
      };

      // 获取表册详情
      get_book_detail: {
        Args: { p_book_id: string };
        Returns: { book: any; records: any[] };
      };

      // 批量上传抄表记录
      batch_upload_readings: {
        Args: { p_records: any[] };
        Returns: { success: number; failed: number };
      };

      // 获取抄表统计
      get_reading_statistics: {
        Args: { p_period: string };
        Returns: { total: number; read: number; abnormal: number; verified: number };
      };

      // 标记所有消息已读
      mark_all_messages_read: {
        Args: { p_user_id: string };
        Returns: void;
      };
    };

    Enums: {
      [_ in never]: never;
    };
  };
}

