// pages/revenue/stats/stats.ts
import { RevenueManager, formatAmount, formatDate } from '../../../utils/revenue'
import { RevenueRecord, RevenueType, RevenueTypeNames, RevenueStats } from '../../../types/revenue'

Page({
  data: {
    loading: false,
    
    // 统计数据
    stats: {
      totalAmount: 0,
      monthlyAmount: 0,
      yearlyAmount: 0,
      recordCount: 0,
      avgAmount: 0,
      typeStats: []
    } as RevenueStats,
    
    // 时间范围选择
    timeRange: 'month', // month, quarter, year, all
    timeRangeOptions: [
      { label: '本月', value: 'month' },
      { label: '本季度', value: 'quarter' },
      { label: '本年', value: 'year' },
      { label: '全部', value: 'all' }
    ],
    
    // 图表数据
    chartData: {
      typeChart: [] as any[],
      trendChart: [] as any[]
    },
    
    // 详细记录
    records: [] as RevenueRecord[],
    filteredRecords: [] as RevenueRecord[],
    
    // 排行榜
    topRecords: [] as RevenueRecord[],
    
    // 趋势分析
    trendData: [] as any[]
  },

  onLoad() {
    this.loadStats()
  },

  onShow() {
    this.loadStats()
  },

  onPullDownRefresh() {
    this.loadStats()
    wx.stopPullDownRefresh()
  },

  // 加载统计数据
  async loadStats() {
    this.setData({ loading: true })
    
    try {
      const records = await RevenueManager.getAllRecords()
      this.setData({ records })
      
      this.calculateStats()
      this.generateChartData()
      this.generateTrendData()
      this.getTopRecords()
      
    } catch (error) {
      console.error('加载统计数据失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 计算统计数据
  calculateStats() {
    const { records, timeRange } = this.data
    const now = new Date()
    let filteredRecords = records

    // 根据时间范围筛选
    if (timeRange !== 'all') {
      const startDate = this.getStartDate(timeRange, now)
      filteredRecords = records.filter(record => 
        new Date(record.date) >= startDate
      )
    }

    // 计算基础统计
    const totalAmount = filteredRecords.reduce((sum, record) => sum + record.amount, 0)
    const recordCount = filteredRecords.length
    const avgAmount = recordCount > 0 ? totalAmount / recordCount : 0

    // 计算本月和本年数据
    const thisMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
    const thisYear = now.getFullYear().toString()
    
    const monthlyRecords = records.filter(record => record.date.startsWith(thisMonth))
    const yearlyRecords = records.filter(record => record.date.startsWith(thisYear))
    
    const monthlyAmount = monthlyRecords.reduce((sum, record) => sum + record.amount, 0)
    const yearlyAmount = yearlyRecords.reduce((sum, record) => sum + record.amount, 0)

    // 按类型统计
    const typeStats = this.calculateTypeStats(filteredRecords)

    const stats: RevenueStats = {
      totalAmount,
      monthlyAmount,
      yearlyAmount,
      recordCount,
      avgAmount,
      typeStats
    }

    this.setData({ 
      stats,
      filteredRecords
    })
  },

  // 计算类型统计
  calculateTypeStats(records: RevenueRecord[]) {
    const typeMap = new Map<RevenueType, { amount: number, count: number }>()
    
    // 初始化所有类型
    Object.values(RevenueType).forEach(type => {
      typeMap.set(type, { amount: 0, count: 0 })
    })

    // 统计各类型数据
    records.forEach(record => {
      const current = typeMap.get(record.type) || { amount: 0, count: 0 }
      current.amount += record.amount
      current.count += 1
      typeMap.set(record.type, current)
    })

    const totalAmount = records.reduce((sum, record) => sum + record.amount, 0)

    // 转换为数组并计算百分比
    return Array.from(typeMap.entries()).map(([type, data]) => ({
      type,
      amount: data.amount,
      count: data.count,
      percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0
    })).filter(item => item.amount > 0) // 只显示有数据的类型
  },

  // 生成图表数据
  generateChartData() {
    const { stats } = this.data
    
    // 类型分布图表数据
    const typeChart = stats.typeStats.map(item => ({
      name: RevenueTypeNames[item.type],
      value: item.amount,
      percentage: item.percentage.toFixed(1)
    }))

    this.setData({
      'chartData.typeChart': typeChart
    })
  },

  // 生成趋势数据
  generateTrendData() {
    const { records } = this.data
    const trendMap = new Map<string, number>()

    // 按日期分组统计
    records.forEach(record => {
      const date = record.date
      const current = trendMap.get(date) || 0
      trendMap.set(date, current + record.amount)
    })

    // 转换为数组并排序
    const trendData = Array.from(trendMap.entries())
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30) // 只显示最近30天

    this.setData({ trendData })
  },

  // 获取排行榜数据
  getTopRecords() {
    const { filteredRecords } = this.data
    const topRecords = [...filteredRecords]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10) // 取前10条

    this.setData({ topRecords })
  },

  // 获取开始日期
  getStartDate(timeRange: string, now: Date): Date {
    const year = now.getFullYear()
    const month = now.getMonth()

    switch (timeRange) {
      case 'month':
        return new Date(year, month, 1)
      case 'quarter':
        const quarterMonth = Math.floor(month / 3) * 3
        return new Date(year, quarterMonth, 1)
      case 'year':
        return new Date(year, 0, 1)
      default:
        return new Date(0) // 返回最早日期
    }
  },

  // 时间范围改变
  onTimeRangeChange(e: any) {
    const index = e.detail.value
    const timeRange = this.data.timeRangeOptions[index].value
    this.setData({ timeRange })
    this.calculateStats()
    this.generateChartData()
    this.generateTrendData()
    this.getTopRecords()
  },

  // 查看记录详情
  viewRecord(e: any) {
    const { record } = e.currentTarget.dataset
    wx.navigateTo({
      url: `../list/list?highlight=${record.id}`
    })
  },

  // 导航到添加页面
  goToAdd() {
    wx.navigateTo({
      url: '../add/add'
    })
  },

  // 导航到列表页面
  goToList() {
    wx.navigateTo({
      url: '../list/list'
    })
  },

  // 分享统计报告
  onShareAppMessage() {
    const { stats } = this.data
    return {
      title: `我的营收统计：总收入 ¥${formatAmount(stats.totalAmount)}`,
      path: '/pages/revenue/stats/stats'
    }
  },

  // 格式化金额
  formatAmount,
  
  // 格式化日期
  formatDate,

  // 获取类型名称
  getTypeName(type: RevenueType): string {
    return RevenueTypeNames[type] || '未知类型'
  },

  // 获取时间范围标签
  getTimeRangeLabel(): string {
    const option = this.data.timeRangeOptions.find(opt => opt.value === this.data.timeRange)
    return option?.label || '全部'
  }
})