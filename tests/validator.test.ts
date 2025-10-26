/**
 * 验证器测试
 */

import { Validator } from '../miniprogram/utils/validator';
import { RevenueType } from '../miniprogram/types/revenue';

describe('Validator', () => {
  describe('validateAmount', () => {
    it('应该接受有效的金额', () => {
      expect(Validator.validateAmount('100')).toBeNull();
      expect(Validator.validateAmount('100.00')).toBeNull();
      expect(Validator.validateAmount('0.01')).toBeNull();
      expect(Validator.validateAmount('999999.99')).toBeNull();
    });

    it('应该拒绝空金额', () => {
      const error = Validator.validateAmount('');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('请输入金额');
    });

    it('应该拒绝负数金额', () => {
      const error = Validator.validateAmount('-100');
      expect(error).not.toBeNull();
    });

    it('应该拒绝零金额', () => {
      const error = Validator.validateAmount('0');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('必须大于0');
    });

    it('应该拒绝非数字金额', () => {
      const error = Validator.validateAmount('abc');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('格式不正确');
    });

    it('应该拒绝超过最大值的金额', () => {
      const error = Validator.validateAmount('1000000000');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('不能超过');
    });

    it('应该拒绝超过两位小数的金额', () => {
      const error = Validator.validateAmount('100.123');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('最多保留两位小数');
    });
  });

  describe('validateDescription', () => {
    it('应该接受有效的描述', () => {
      expect(Validator.validateDescription('测试描述')).toBeNull();
      expect(Validator.validateDescription('This is a test')).toBeNull();
    });

    it('应该拒绝空描述', () => {
      const error = Validator.validateDescription('');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('请输入描述');
    });

    it('应该拒绝只有空格的描述', () => {
      const error = Validator.validateDescription('   ');
      expect(error).not.toBeNull();
    });

    it('应该拒绝太短的描述', () => {
      const error = Validator.validateDescription('a');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('至少需要2个字符');
    });

    it('应该拒绝太长的描述', () => {
      const longText = 'a'.repeat(201);
      const error = Validator.validateDescription(longText);
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('不能超过200个字符');
    });
  });

  describe('validateDate', () => {
    it('应该接受有效的日期', () => {
      expect(Validator.validateDate('2024-01-01')).toBeNull();
      expect(Validator.validateDate('2024-12-31')).toBeNull();
    });

    it('应该拒绝空日期', () => {
      const error = Validator.validateDate('');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('请选择日期');
    });

    it('应该拒绝无效的日期格式', () => {
      const error = Validator.validateDate('invalid-date');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('格式不正确');
    });

    it('应该拒绝未来日期', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];
      
      const error = Validator.validateDate(dateStr);
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('不能是未来日期');
    });

    it('应该拒绝太久远的日期', () => {
      const elevenYearsAgo = new Date();
      elevenYearsAgo.setFullYear(elevenYearsAgo.getFullYear() - 11);
      const dateStr = elevenYearsAgo.toISOString().split('T')[0];
      
      const error = Validator.validateDate(dateStr);
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('不能早于10年前');
    });
  });

  describe('validateUserId', () => {
    it('应该接受有效的用户ID', () => {
      expect(Validator.validateUserId('user123')).toBeNull();
      expect(Validator.validateUserId('test_user')).toBeNull();
    });

    it('应该拒绝空用户ID', () => {
      const error = Validator.validateUserId('');
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('用户信息错误');
    });
  });

  describe('validateType', () => {
    it('应该接受有效的营收类型', () => {
      expect(Validator.validateType(RevenueType.SALES)).toBeNull();
      expect(Validator.validateType(RevenueType.SERVICE)).toBeNull();
      expect(Validator.validateType(RevenueType.INVESTMENT)).toBeNull();
      expect(Validator.validateType(RevenueType.OTHER)).toBeNull();
    });

    it('应该拒绝无效的类型', () => {
      const error = Validator.validateType('invalid' as RevenueType);
      expect(error).not.toBeNull();
      expect(error?.toUserMessage()).toContain('有效的营收类型');
    });
  });

  describe('validateRevenueForm', () => {
    const validForm = {
      amount: '100.00',
      type: RevenueType.SALES,
      description: '测试描述',
      date: '2024-01-01',
      userId: 'test_user'
    };

    it('应该接受有效的表单', () => {
      const result = Validator.validateRevenueForm(validForm);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('应该拒绝无效的金额', () => {
      const invalidForm = { ...validForm, amount: 'invalid' };
      const result = Validator.validateRevenueForm(invalidForm);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('应该拒绝空描述', () => {
      const invalidForm = { ...validForm, description: '' };
      const result = Validator.validateRevenueForm(invalidForm);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('应该返回所有错误', () => {
      const invalidForm = {
        amount: '',
        type: RevenueType.SALES,
        description: '',
        date: '',
        userId: ''
      };
      const result = Validator.validateRevenueForm(invalidForm);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });

    it('getFirstError 应该返回第一个错误信息', () => {
      const invalidForm = { ...validForm, amount: '', description: '' };
      const result = Validator.validateRevenueForm(invalidForm);
      const firstError = Validator.getFirstError(result);
      expect(firstError).not.toBeNull();
      expect(typeof firstError).toBe('string');
    });
  });
});

