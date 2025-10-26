// pages/revenue/add/add.ts
import { RevenueManager } from '../../../utils/revenue'
import { RevenueRecord, RevenueType, RevenueTypeNames } from '../../../types/revenue'
import { RevenueAddPageData } from '../../../types/pages'
import { InputEvent, PickerChangeEvent, DatePickerChangeEvent } from '../../../types/events'
import { Validator } from '../../../utils/validator'
import { handleError } from '../../../utils/error-handler'

Page<RevenueAddPageData>({
  data: {
    form: {
      amount: '',
      type: RevenueType.SALES,
      description: '',
      date: '',
      userId: ''
    },
    typeOptions: [
      { label: RevenueTypeNames[RevenueType.SALES], value: RevenueType.SALES },
      { label: RevenueTypeNames[RevenueType.SERVICE], value: RevenueType.SERVICE },
      { label: RevenueTypeNames[RevenueType.INVESTMENT], value: RevenueType.INVESTMENT },
      { label: RevenueTypeNames[RevenueType.OTHER], value: RevenueType.OTHER }
    ],
    loading: false,
    mode: 'add' as const
  },

  onLoad() {
    // 设置默认日期为今天
    const today = new Date()
    const dateStr = today.getFullYear() + '-' + 
                   String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(today.getDate()).padStart(2, '0')
    
    // 获取用户ID（这里简化处理，实际应该从登录状态获取）
    const userId = wx.getStorageSync('userId') || 'default_user'
    
    this.setData({
      'form.date': dateStr,
      'form.userId': userId
    })
  },

  // 输入金额
  onAmountInput(e: InputEvent) {
    const value = e.detail.value
    // 只允许输入数字和小数点
    const numericValue = value.replace(/[^\d.]/g, '')
    this.setData({
      'form.amount': numericValue
    })
  },

  // 选择类型
  onTypeChange(e: PickerChangeEvent) {
    const index = e.detail.value as number
    const type = this.data.typeOptions[index].value
    this.setData({
      'form.type': type
    })
  },

  // 输入描述
  onDescriptionInput(e: InputEvent) {
    this.setData({
      'form.description': e.detail.value
    })
  },

  // 选择日期
  onDateChange(e: DatePickerChangeEvent) {
    this.setData({
      'form.date': e.detail.value
    })
  },

  // 验证表单
  validateForm(): boolean {
    const result = Validator.validateRevenueForm(this.data.form);
    
    if (!result.valid) {
      const errorMessage = Validator.getFirstError(result);
      if (errorMessage) {
        wx.showToast({
          title: errorMessage,
          icon: 'none',
          duration: 2000
        });
      }
      return false;
    }
    
    return true;
  },

  // 提交表单
  async onSubmit() {
    if (!this.validateForm()) {
      return
    }

    this.setData({ loading: true })

    try {
      const record: Omit<RevenueRecord, 'id' | 'createTime' | 'updateTime'> = {
        amount: parseFloat(this.data.form.amount),
        type: this.data.form.type,
        description: this.data.form.description.trim(),
        date: this.data.form.date,
        userId: this.data.form.userId
      }

      await RevenueManager.addRecord(record)

      wx.showToast({
        title: '添加成功',
        icon: 'success',
        duration: 1500
      })

      // 重置表单
      setTimeout(() => {
        this.setData({
          'form.amount': '',
          'form.description': ''
        })
      }, 1500)

    } catch (error) {
      handleError(error, { logError: true })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 重置表单
  onReset() {
    const today = new Date()
    const dateStr = today.getFullYear() + '-' + 
                   String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(today.getDate()).padStart(2, '0')
    
    const userId = wx.getStorageSync('userId') || 'default_user'

    this.setData({
      form: {
        amount: '',
        type: RevenueType.SALES,
        description: '',
        date: dateStr,
        userId: userId
      }
    })
  }
})