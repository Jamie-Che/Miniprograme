/**
 * 错误类型定义
 */

/**
 * 错误码枚举
 */
export enum ErrorCode {
  // 通用错误 1000-1999
  UNKNOWN = 1000,
  NETWORK_ERROR = 1001,
  TIMEOUT = 1002,
  
  // 数据错误 2000-2999
  DATA_NOT_FOUND = 2000,
  DATA_INVALID = 2001,
  STORAGE_ERROR = 2002,
  
  // 验证错误 3000-3999
  VALIDATION_ERROR = 3000,
  AMOUNT_INVALID = 3001,
  DATE_INVALID = 3002,
  DESCRIPTION_EMPTY = 3003,
  USER_INFO_MISSING = 3004,
  
  // 业务错误 4000-4999
  OPERATION_FAILED = 4000,
  RECORD_NOT_FOUND = 4001,
  RECORD_ALREADY_EXISTS = 4002,
}

/**
 * 错误消息映射
 */
export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.UNKNOWN]: '未知错误',
  [ErrorCode.NETWORK_ERROR]: '网络连接失败',
  [ErrorCode.TIMEOUT]: '请求超时',
  
  [ErrorCode.DATA_NOT_FOUND]: '数据不存在',
  [ErrorCode.DATA_INVALID]: '数据格式错误',
  [ErrorCode.STORAGE_ERROR]: '本地存储错误',
  
  [ErrorCode.VALIDATION_ERROR]: '数据验证失败',
  [ErrorCode.AMOUNT_INVALID]: '请输入有效金额',
  [ErrorCode.DATE_INVALID]: '请选择有效日期',
  [ErrorCode.DESCRIPTION_EMPTY]: '请输入描述',
  [ErrorCode.USER_INFO_MISSING]: '用户信息错误',
  
  [ErrorCode.OPERATION_FAILED]: '操作失败',
  [ErrorCode.RECORD_NOT_FOUND]: '记录不存在',
  [ErrorCode.RECORD_ALREADY_EXISTS]: '记录已存在',
};

/**
 * 应用错误类
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly userMessage: string;
  public readonly originalError?: Error;
  
  constructor(
    code: ErrorCode,
    userMessage?: string,
    originalError?: Error
  ) {
    super(userMessage || ErrorMessages[code]);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage || ErrorMessages[code];
    this.originalError = originalError;
    
    // 保持原型链
    Object.setPrototypeOf(this, AppError.prototype);
  }
  
  /**
   * 转换为用户友好的错误信息
   */
  toUserMessage(): string {
    return this.userMessage;
  }
  
  /**
   * 转换为日志格式
   */
  toLogFormat(): string {
    return `[${this.code}] ${this.message}${
      this.originalError ? ` | Original: ${this.originalError.message}` : ''
    }`;
  }
}

/**
 * 验证错误类
 */
export class ValidationError extends AppError {
  public readonly field?: string;
  
  constructor(message: string, field?: string, code: ErrorCode = ErrorCode.VALIDATION_ERROR) {
    super(code, message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * 数据错误类
 */
export class DataError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.DATA_INVALID) {
    super(code, message);
    this.name = 'DataError';
  }
}

/**
 * 业务错误类
 */
export class BusinessError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.OPERATION_FAILED) {
    super(code, message);
    this.name = 'BusinessError';
  }
}

