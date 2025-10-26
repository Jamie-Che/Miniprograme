/**
 * 错误处理工具类
 */

import { AppError, ErrorCode, ErrorMessages } from '../types/errors';

/**
 * 错误处理器配置
 */
interface ErrorHandlerOptions {
  showToast?: boolean;
  logError?: boolean;
  reportError?: boolean;
  duration?: number;
}

/**
 * 错误处理器类
 */
export class ErrorHandler {
  /**
   * 处理错误
   */
  static handle(
    error: unknown,
    options: ErrorHandlerOptions = {}
  ): AppError {
    const {
      showToast = true,
      logError = true,
      reportError = false,
      duration = 2000
    } = options;
    
    // 转换为 AppError
    const appError = this.normalizeError(error);
    
    // 记录错误日志
    if (logError) {
      this.logError(appError);
    }
    
    // 显示用户提示
    if (showToast) {
      this.showErrorToast(appError, duration);
    }
    
    // 上报错误（可选）
    if (reportError) {
      this.reportError(appError);
    }
    
    return appError;
  }
  
  /**
   * 标准化错误对象
   */
  static normalizeError(error: unknown): AppError {
    // 已经是 AppError
    if (error instanceof AppError) {
      return error;
    }
    
    // 标准 Error 对象
    if (error instanceof Error) {
      return new AppError(
        ErrorCode.UNKNOWN,
        error.message,
        error
      );
    }
    
    // 字符串错误
    if (typeof error === 'string') {
      return new AppError(ErrorCode.UNKNOWN, error);
    }
    
    // 其他类型
    return new AppError(
      ErrorCode.UNKNOWN,
      '发生未知错误'
    );
  }
  
  /**
   * 记录错误日志
   */
  static logError(error: AppError): void {
    console.error('[ErrorHandler]', error.toLogFormat());
    
    if (error.originalError) {
      console.error('[Original Error]', error.originalError);
    }
  }
  
  /**
   * 显示错误提示
   */
  static showErrorToast(error: AppError, duration: number = 2000): void {
    wx.showToast({
      title: error.toUserMessage(),
      icon: 'none',
      duration
    });
  }
  
  /**
   * 上报错误（可以对接错误监控平台）
   */
  static reportError(error: AppError): void {
    // TODO: 对接错误监控平台
    console.log('[Error Report]', {
      code: error.code,
      message: error.message,
      timestamp: Date.now()
    });
  }
  
  /**
   * 处理 Promise 错误
   */
  static async handleAsync<T>(
    promise: Promise<T>,
    options?: ErrorHandlerOptions
  ): Promise<[AppError | null, T | null]> {
    try {
      const result = await promise;
      return [null, result];
    } catch (error) {
      const appError = this.handle(error, options);
      return [appError, null];
    }
  }
  
  /**
   * 创建错误
   */
  static create(
    code: ErrorCode,
    message?: string
  ): AppError {
    return new AppError(code, message);
  }
}

/**
 * 便捷的错误处理函数
 */
export function handleError(
  error: unknown,
  options?: ErrorHandlerOptions
): AppError {
  return ErrorHandler.handle(error, options);
}

/**
 * 异步错误处理函数
 */
export async function handleAsync<T>(
  promise: Promise<T>,
  options?: ErrorHandlerOptions
): Promise<[AppError | null, T | null]> {
  return ErrorHandler.handleAsync(promise, options);
}

/**
 * 创建错误
 */
export function createError(
  code: ErrorCode,
  message?: string
): AppError {
  return ErrorHandler.create(code, message);
}

