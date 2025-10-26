/**
 * 表单验证器
 */

import { ValidationError, ErrorCode } from '../types/errors';
import { RevenueType } from '../types/revenue';

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * 营收表单数据
 */
export interface RevenueFormData {
  amount: string;
  type: RevenueType;
  description: string;
  date: string;
  userId: string;
}

/**
 * 验证器类
 */
export class Validator {
  /**
   * 验证金额
   */
  static validateAmount(amount: string): ValidationError | null {
    if (!amount || amount.trim() === '') {
      return new ValidationError('请输入金额', 'amount', ErrorCode.AMOUNT_INVALID);
    }
    
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount)) {
      return new ValidationError('金额格式不正确', 'amount', ErrorCode.AMOUNT_INVALID);
    }
    
    if (numAmount <= 0) {
      return new ValidationError('金额必须大于0', 'amount', ErrorCode.AMOUNT_INVALID);
    }
    
    if (numAmount > 999999999.99) {
      return new ValidationError('金额不能超过999,999,999.99', 'amount', ErrorCode.AMOUNT_INVALID);
    }
    
    // 验证小数位数
    const decimalMatch = amount.match(/\.(\d+)$/);
    if (decimalMatch && decimalMatch[1].length > 2) {
      return new ValidationError('金额最多保留两位小数', 'amount', ErrorCode.AMOUNT_INVALID);
    }
    
    return null;
  }
  
  /**
   * 验证描述
   */
  static validateDescription(description: string): ValidationError | null {
    if (!description || description.trim() === '') {
      return new ValidationError('请输入描述', 'description', ErrorCode.DESCRIPTION_EMPTY);
    }
    
    if (description.trim().length < 2) {
      return new ValidationError('描述至少需要2个字符', 'description', ErrorCode.DESCRIPTION_EMPTY);
    }
    
    if (description.length > 200) {
      return new ValidationError('描述不能超过200个字符', 'description', ErrorCode.DESCRIPTION_EMPTY);
    }
    
    return null;
  }
  
  /**
   * 验证日期
   */
  static validateDate(date: string): ValidationError | null {
    if (!date || date.trim() === '') {
      return new ValidationError('请选择日期', 'date', ErrorCode.DATE_INVALID);
    }
    
    const dateObj = new Date(date);
    
    if (isNaN(dateObj.getTime())) {
      return new ValidationError('日期格式不正确', 'date', ErrorCode.DATE_INVALID);
    }
    
    // 验证日期不能是未来日期
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (dateObj > today) {
      return new ValidationError('日期不能是未来日期', 'date', ErrorCode.DATE_INVALID);
    }
    
    // 验证日期不能太久远（10年前）
    const tenYearsAgo = new Date();
    tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);
    
    if (dateObj < tenYearsAgo) {
      return new ValidationError('日期不能早于10年前', 'date', ErrorCode.DATE_INVALID);
    }
    
    return null;
  }
  
  /**
   * 验证用户ID
   */
  static validateUserId(userId: string): ValidationError | null {
    if (!userId || userId.trim() === '') {
      return new ValidationError('用户信息错误', 'userId', ErrorCode.USER_INFO_MISSING);
    }
    
    return null;
  }
  
  /**
   * 验证营收类型
   */
  static validateType(type: RevenueType): ValidationError | null {
    const validTypes = Object.values(RevenueType);
    
    if (!validTypes.includes(type)) {
      return new ValidationError('请选择有效的营收类型', 'type', ErrorCode.VALIDATION_ERROR);
    }
    
    return null;
  }
  
  /**
   * 验证完整的营收表单
   */
  static validateRevenueForm(form: RevenueFormData): ValidationResult {
    const errors: ValidationError[] = [];
    
    // 验证各个字段
    const amountError = this.validateAmount(form.amount);
    if (amountError) errors.push(amountError);
    
    const typeError = this.validateType(form.type);
    if (typeError) errors.push(typeError);
    
    const descError = this.validateDescription(form.description);
    if (descError) errors.push(descError);
    
    const dateError = this.validateDate(form.date);
    if (dateError) errors.push(dateError);
    
    const userIdError = this.validateUserId(form.userId);
    if (userIdError) errors.push(userIdError);
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  /**
   * 获取第一个错误信息
   */
  static getFirstError(result: ValidationResult): string | null {
    return result.errors.length > 0 ? result.errors[0].toUserMessage() : null;
  }
}

