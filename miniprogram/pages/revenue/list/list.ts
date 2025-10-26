// pages/revenue/list/list.ts
import { RevenueManager, formatAmount, formatDate } from '../../../utils/revenue'
import { RevenueRecord, RevenueType, RevenueTypeNames } from '../../../types/revenue'
import { RevenueListPageData } from '../../../types/pages'
import { PickerChangeEvent, InputEvent, CustomEvent, RecordDataset, DatePickerChangeEvent } from '../../../types/events'
import { handleError } from '../../../utils/error-handler'

Page<RevenueListPageData>({
  data: {
    records: [] as RevenueRecord[],
    filteredRecords: [] as RevenueRecord[],
    loading: false,
    refreshing: false,
    hasMore: true,
    page: 1,
    pageSize: 20,
    
    // 筛选条件
    filter: {
      type: '' as RevenueType | '',
      startDate: '',
      endDate: '',
      keyword: ''
    },
    
    // 筛选选项
    typeOptions: [
      { label: '全部类型', value: '' },
      { label: RevenueTypeNames[RevenueType.SALES], value: RevenueType.SALES },
      { label: RevenueTypeNames[RevenueType.SERVICE], value: RevenueType.SERVICE },
      { label: RevenueTypeNames[RevenueType.INVESTMENT], value: RevenueType.INVESTMENT },
      { label: RevenueTypeNames[RevenueType.OTHER], value: RevenueType.OTHER }
    ],
    
    // 统计信息
    stats: {
      totalAmount: 0,
      totalCount: 0
    },
    
    // UI状态
    showFilter: false,
    selectedRecord: null as RevenueRecord | null
  },

  onLoad() {
    this.loadRecords()
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadRecords()
  },

  onPullDownRefresh() {
    this.refreshRecords()
  },

  onReachBottom() {
    this.loadMoreRecords()
  },

  // 加载记录
  async loadRecords() {
    this.setData({ loading: true })
    
    try {
      const records = await RevenueManager.getAllRecords()
      this.setData({ 
        records,
        filteredRecords: records
      })
      this.updateStats()
    } catch (error) {
      handleError(error, { logError: true })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 刷新记录
  async refreshRecords() {
    this.setData({ refreshing: true })
    await this.loadRecords()
    this.setData({ refreshing: false })
    wx.stopPullDownRefresh()
  },

  // 加载更多记录
  async loadMoreRecords() {
    if (!this.data.hasMore || this.data.loading) {
      return
    }

    // 这里可以实现分页加载逻辑
    // 目前使用本地存储，暂时不需要分页
  },

  // 更新统计信息
  updateStats() {
    const { filteredRecords } = this.data
    const totalAmount = filteredRecords.reduce((sum, record) => sum + record.amount, 0)
    const totalCount = filteredRecords.length

    this.setData({
      'stats.totalAmount': totalAmount,
      'stats.totalCount': totalCount
    })
  },

  // 应用筛选
  applyFilter() {
    const { records, filter } = this.data
    let filtered = [...records]

    // 按类型筛选
    if (filter.type) {
      filtered = filtered.filter(record => record.type === filter.type)
    }

    // 按日期范围筛选
    if (filter.startDate) {
      filtered = filtered.filter(record => record.date >= filter.startDate)
    }
    if (filter.endDate) {
      filtered = filtered.filter(record => record.date <= filter.endDate)
    }

    // 按关键词筛选
    if (filter.keyword) {
      const keyword = filter.keyword.toLowerCase()
      filtered = filtered.filter(record => 
        record.description?.toLowerCase().includes(keyword)
      )
    }

    this.setData({ filteredRecords: filtered })
    this.updateStats()
  },

  // 切换筛选面板
  toggleFilter() {
    this.setData({ showFilter: !this.data.showFilter })
  },

  // 筛选类型改变
  onFilterTypeChange(e: PickerChangeEvent) {
    const index = e.detail.value as number
    const type = this.data.typeOptions[index].value
    this.setData({ 'filter.type': type })
    this.applyFilter()
  },

  // 筛选开始日期改变
  onFilterStartDateChange(e: DatePickerChangeEvent) {
    this.setData({ 'filter.startDate': e.detail.value })
    this.applyFilter()
  },

  // 筛选结束日期改变
  onFilterEndDateChange(e: DatePickerChangeEvent) {
    this.setData({ 'filter.endDate': e.detail.value })
    this.applyFilter()
  },

  // 关键词搜索
  onKeywordInput(e: InputEvent) {
    this.setData({ 'filter.keyword': e.detail.value })
    // 延迟搜索，避免频繁触发
    clearTimeout(this.searchTimer)
    this.searchTimer = setTimeout(() => {
      this.applyFilter()
    }, 500)
  },

  // 清除筛选
  clearFilter() {
    this.setData({
      filter: {
        type: '',
        startDate: '',
        endDate: '',
        keyword: ''
      },
      filteredRecords: this.data.records
    })
    this.updateStats()
  },

  // 查看记录详情
  viewRecord(e: CustomEvent<RecordDataset>) {
    const { record } = e.currentTarget.dataset
    this.setData({ selectedRecord: record })
  },

  // 关闭详情
  closeDetail() {
    this.setData({ selectedRecord: null })
  },

  // 编辑记录
  editRecord(e: CustomEvent<RecordDataset>) {
    const { record } = e.currentTarget.dataset
    wx.navigateTo({
      url: `../add/add?id=${record.id}&mode=edit`
    })
  },

  // 删除记录
  async deleteRecord(e: CustomEvent<RecordDataset>) {
    const { record } = e.currentTarget.dataset
    
    const result = await new Promise<boolean>((resolve) => {
      wx.showModal({
        title: '确认删除',
        content: '确定要删除这条营收记录吗？',
        success: (res) => resolve(res.confirm),
        fail: () => resolve(false)
      })
    })

    if (!result) return

    try {
      await RevenueManager.deleteRecord(record.id)
      wx.showToast({
        title: '删除成功',
        icon: 'success',
        duration: 1500
      })
      this.loadRecords()
    } catch (error) {
      handleError(error, { logError: true })
    }
  },

  // 导航到添加页面
  goToAdd() {
    wx.navigateTo({
      url: '../add/add'
    })
  },

  // 格式化金额
  formatAmount,
  
  // 格式化日期
  formatDate,

  // 获取类型名称
  getTypeName(type: RevenueType): string {
    return RevenueTypeNames[type] || '未知类型'
  },

  // 搜索定时器
  searchTimer: number | null = null
})