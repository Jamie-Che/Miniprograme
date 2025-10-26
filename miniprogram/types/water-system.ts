// miniprogram/types/water-system.ts
// 水务系统核心数据类型定义

/**
 * 用户角色枚举
 */
export enum UserRole {
  CUSTOMER = 'customer',           // C端用户
  METER_READER = 'meter_reader',   // 抄表员
  ADMIN = 'admin'                  // 管理员
}

/**
 * 用户信息
 */
export interface UserInfo {
  userId: string;              // 用户ID
  openId: string;              // 微信OpenID
  nickName: string;            // 昵称
  avatarUrl: string;           // 头像
  phone?: string;              // 手机号
  role: UserRole;              // 用户角色
  createTime: string;          // 创建时间
}

/**
 * 户号状态
 */
export enum AccountStatus {
  NORMAL = 'normal',           // 正常
  ARREARS = 'arrears',         // 欠费
  STOPPED = 'stopped',         // 停水
  CANCELLED = 'cancelled'      // 注销
}

/**
 * 户号信息
 */
export interface AccountInfo {
  accountId: string;           // 户号ID（客户编号）
  accountNo: string;           // 户号
  userName: string;            // 用户姓名
  address: string;             // 用水地址
  meterNo: string;             // 水表编号
  status: AccountStatus;       // 户号状态
  balance: number;             // 账户余额
  arrears: number;             // 欠费金额
  bookId?: string;             // 所属表册ID
  isDefault: boolean;          // 是否默认户号
  bindTime: string;            // 绑定时间
}

/**
 * 账单状态
 */
export enum BillStatus {
  UNPAID = 'unpaid',           // 未缴费
  PAID = 'paid',               // 已缴费
  OVERDUE = 'overdue',         // 逾期
  CANCELLED = 'cancelled'      // 已取消
}

/**
 * 账单信息
 */
export interface BillInfo {
  billId: string;              // 账单ID
  accountId: string;           // 户号ID
  accountNo: string;           // 户号
  period: string;              // 账期（YYYY-MM）
  previousReading: number;     // 上期读数
  currentReading: number;      // 本期读数
  usage: number;               // 用水量（立方米）
  unitPrice: number;           // 单价（元/立方米）
  waterFee: number;            // 水费
  sewageFee: number;           // 污水处理费
  otherFee: number;            // 其他费用
  totalAmount: number;         // 应缴总额
  status: BillStatus;          // 账单状态
  dueDate: string;             // 应缴日期
  createTime: string;          // 生成时间
}

/**
 * 缴费方式
 */
export enum PaymentMethod {
  WECHAT = 'wechat',           // 微信支付
  ALIPAY = 'alipay',           // 支付宝
  BANK = 'bank',               // 银行转账
  CASH = 'cash',               // 现金
  BALANCE = 'balance'          // 余额支付
}

/**
 * 缴费记录
 */
export interface PaymentRecord {
  paymentId: string;           // 缴费ID
  billId: string;              // 账单ID
  accountId: string;           // 户号ID
  accountNo: string;           // 户号
  amount: number;              // 缴费金额
  method: PaymentMethod;       // 缴费方式
  transactionNo: string;       // 交易流水号
  invoiceNo?: string;          // 发票号
  payTime: string;             // 缴费时间
  operator?: string;           // 操作员
}

/**
 * 用水记录
 */
export interface UsageRecord {
  recordId: string;            // 记录ID
  accountId: string;           // 户号ID
  period: string;              // 账期
  usage: number;               // 用水量
  amount: number;              // 费用
  readTime: string;            // 抄表时间
}

/**
 * 业务类型
 */
export enum BusinessType {
  INSTALLATION = 'installation',     // 用户报装
  TRANSFER = 'transfer',             // 过户
  CANCELLATION = 'cancellation',     // 销户
  METER_CHANGE = 'meter_change',     // 换表
  COMPLAINT = 'complaint',           // 投诉建议
  REPAIR = 'repair'                  // 报修
}

/**
 * 业务状态
 */
export enum BusinessStatus {
  PENDING = 'pending',               // 待审核
  APPROVED = 'approved',             // 已通过
  REJECTED = 'rejected',             // 已驳回
  PROCESSING = 'processing',         // 处理中
  COMPLETED = 'completed',           // 已完成
  CANCELLED = 'cancelled'            // 已取消
}

/**
 * 业务申请
 */
export interface BusinessApplication {
  applicationId: string;       // 申请ID
  userId: string;              // 用户ID
  accountId?: string;          // 户号ID（如有）
  type: BusinessType;          // 业务类型
  status: BusinessStatus;      // 业务状态
  title: string;               // 标题
  content: string;             // 申请内容
  attachments: string[];       // 附件图片URLs
  contactName: string;         // 联系人
  contactPhone: string;        // 联系电话
  address?: string;            // 地址
  remark?: string;             // 备注
  replyContent?: string;       // 回复内容
  applyTime: string;           // 申请时间
  updateTime: string;          // 更新时间
}

/**
 * 通知类型
 */
export enum NoticeType {
  WATER_STOP = 'water_stop',         // 停水通知
  WATER_QUALITY = 'water_quality',   // 水质公告
  NEWS = 'news',                     // 新闻资讯
  POLICY = 'policy',                 // 政策法规
  GUIDE = 'guide',                   // 办事指南
  KNOWLEDGE = 'knowledge'            // 用水百科
}

/**
 * 通知公告
 */
export interface Notice {
  noticeId: string;            // 公告ID
  type: NoticeType;            // 公告类型
  title: string;               // 标题
  content: string;             // 内容（HTML或Markdown）
  summary?: string;            // 摘要
  coverImage?: string;         // 封面图
  attachments?: string[];      // 附件
  startTime?: string;          // 停水开始时间（停水通知专用）
  endTime?: string;            // 停水结束时间（停水通知专用）
  affectedAreas?: string[];    // 影响区域
  publishTime: string;         // 发布时间
  isTop: boolean;              // 是否置顶
  viewCount: number;           // 浏览次数
}

/**
 * 电子发票状态
 */
export enum InvoiceStatus {
  PENDING = 'pending',         // 待开具
  ISSUED = 'issued',           // 已开具
  FAILED = 'failed'            // 开具失败
}

/**
 * 电子发票
 */
export interface Invoice {
  invoiceId: string;           // 发票ID
  paymentId: string;           // 缴费记录ID
  invoiceNo: string;           // 发票号码
  invoiceCode: string;         // 发票代码
  amount: number;              // 开票金额
  taxAmount: number;           // 税额
  status: InvoiceStatus;       // 发票状态
  pdfUrl?: string;             // PDF文件URL
  issueTime?: string;          // 开具时间
  buyerName: string;           // 购方名称
  buyerTaxNo?: string;         // 购方税号
}

/**
 * 抄表状态
 */
export enum MeterReadingStatus {
  NOT_READ = 'not_read',       // 未抄表
  READ = 'read',               // 已抄表
  ABNORMAL = 'abnormal',       // 异常
  VERIFIED = 'verified'        // 已审核
}

/**
 * 表计状态
 */
export enum MeterStatus {
  NORMAL = 'normal',           // 正常
  BROKEN = 'broken',           // 表坏
  REVERSED = 'reversed',       // 倒转
  STOPPED = 'stopped',         // 停滞
  REPLACED = 'replaced'        // 已更换
}

/**
 * 抄表记录
 */
export interface MeterReadingRecord {
  recordId: string;            // 记录ID
  accountId: string;           // 户号ID
  accountNo: string;           // 户号
  bookId: string;              // 表册ID
  period: string;              // 抄表期（YYYY-MM）
  previousReading: number;     // 上期读数
  currentReading: number;      // 本期读数
  usage: number;               // 本期用量
  amount: number;              // 本期金额
  meterStatus: MeterStatus;    // 表计状态
  readingStatus: MeterReadingStatus; // 抄表状态
  readerId: string;            // 抄表员ID
  readerName: string;          // 抄表员姓名
  readTime: string;            // 抄表时间
  location?: {                 // 水表位置
    latitude: number;
    longitude: number;
  };
  photos?: string[];           // 照片URLs
  remark?: string;             // 备注
  abnormalReason?: string;     // 异常原因
}

/**
 * 表册信息
 */
export interface MeterBook {
  bookId: string;              // 表册ID
  bookNo: string;              // 表册编号
  bookName: string;            // 表册名称
  readerId?: string;           // 抄表员ID
  readerName?: string;         // 抄表员姓名
  accountCount: number;        // 户数
  readCount: number;           // 已抄户数
  abnormalCount: number;       // 异常户数
  area?: string;               // 区域
  createTime: string;          // 创建时间
}

/**
 * 抄表计划
 */
export interface MeterReadingPlan {
  planId: string;              // 计划ID
  period: string;              // 抄表期
  bookIds: string[];           // 表册IDs
  startDate: string;           // 开始日期
  endDate: string;             // 结束日期
  status: 'draft' | 'active' | 'completed'; // 计划状态
  createTime: string;          // 创建时间
}

/**
 * 消息通知
 */
export interface Message {
  messageId: string;           // 消息ID
  userId: string;              // 用户ID
  type: 'bill' | 'payment' | 'business' | 'notice'; // 消息类型
  title: string;               // 标题
  content: string;             // 内容
  relatedId?: string;          // 关联ID（账单ID、业务ID等）
  isRead: boolean;             // 是否已读
  sendTime: string;            // 发送时间
}

