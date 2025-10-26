// pages/index/index.ts
import { AccountInfo, BillInfo, Notice } from '../../types/water-system';
import { AccountAPI, BillAPI, NoticeAPI } from '../../services/api';

interface PageData {
  currentAccount: AccountInfo | null;
  currentBill: BillInfo | null;
  notices: Notice[];
  loading: boolean;
}

Page<PageData>({
  data: {
    currentAccount: null,
    currentBill: null,
    notices: [],
    loading: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 每次显示时刷新数据
    this.loadData();
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadData().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 加载页面数据
   */
  async loadData() {
    this.setData({ loading: true });

    try {
      // 并行加载数据
      await Promise.all([
        this.loadCurrentAccount(),
        this.loadNotices()
      ]);
    } catch (error: any) {
      console.error('加载数据失败:', error);
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 加载当前户号
   */
  async loadCurrentAccount() {
    try {
      // 从本地缓存获取默认户号ID
      const defaultAccountId = wx.getStorageSync('defaultAccountId');
      
      if (defaultAccountId) {
        const account = await AccountAPI.getAccountDetail(defaultAccountId);
        this.setData({ currentAccount: account });
        
        // 加载当前账单
        await this.loadCurrentBill(defaultAccountId);
      } else {
        // 没有默认户号，尝试获取列表的第一个
        const accounts = await AccountAPI.getAccountList();
        if (accounts.length > 0) {
          this.setData({ currentAccount: accounts[0] });
          await this.loadCurrentBill(accounts[0].accountId);
        }
      }
    } catch (error) {
      console.error('加载户号失败:', error);
    }
  },

  /**
   * 加载当前账单
   */
  async loadCurrentBill(accountId: string) {
    try {
      const bill = await BillAPI.getCurrentBill(accountId);
      this.setData({ currentBill: bill });
    } catch (error) {
      console.error('加载账单失败:', error);
    }
  },

  /**
   * 加载通知公告
   */
  async loadNotices() {
    try {
      const result = await NoticeAPI.getNoticeList(undefined, 1, 5);
      this.setData({ notices: result.list });
    } catch (error) {
      console.error('加载通知失败:', error);
    }
  },

  /**
   * 跳转到户号列表
   */
  goToAccountList() {
    wx.navigateTo({
      url: '/pages/account/list/list'
    });
  },

  /**
   * 跳转到添加户号
   */
  goToAddAccount() {
    wx.navigateTo({
      url: '/pages/account/add/add'
    });
  },

  /**
   * 跳转到缴费页面
   */
  goToPay() {
    if (!this.data.currentBill) return;
    
    wx.navigateTo({
      url: `/pages/water-fee/pay/pay?billId=${this.data.currentBill.billId}`
    });
  },

  /**
   * 跳转到用水查询
   */
  goToUsageQuery() {
    wx.navigateTo({
      url: '/pages/usage/statistics/statistics'
    });
  },

  /**
   * 跳转到缴费记录
   */
  goToPayHistory() {
    wx.navigateTo({
      url: '/pages/water-fee/history/history'
    });
  },

  /**
   * 跳转到业务申请
   */
  goToBusinessApply() {
    wx.navigateTo({
      url: '/pages/business/apply/apply'
    });
  },

  /**
   * 跳转到电子发票
   */
  goToInvoice() {
    wx.navigateTo({
      url: '/pages/water-fee/invoice/invoice'
    });
  },

  /**
   * 跳转到通知列表
   */
  goToNoticeList() {
    wx.switchTab({
      url: '/pages/notice/list/list'
    });
  },

  /**
   * 跳转到通知详情
   */
  goToNoticeDetail(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/notice/detail/detail?id=${id}`
    });
  }
})
