// pages/water-fee/bill/bill.ts
import { BillInfo } from '../../../types/water-system';
import { BillAPI } from '../../../services/api';

interface PageData {
  currentBill: BillInfo | null;
  historyBills: BillInfo[];
  currentAccountId: string;
  loading: boolean;
}

Page<PageData>({
  data: {
    currentBill: null,
    historyBills: [],
    currentAccountId: '',
    loading: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  async loadData() {
    const accountId = wx.getStorageSync('defaultAccountId');
    if (!accountId) {
      wx.showToast({
        title: '请先绑定户号',
        icon: 'none'
      });
      return;
    }

    this.setData({ currentAccountId: accountId, loading: true });

    try {
      await Promise.all([
        this.loadCurrentBill(accountId),
        this.loadHistoryBills(accountId)
      ]);
    } catch (error: any) {
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadCurrentBill(accountId: string) {
    try {
      const bill = await BillAPI.getCurrentBill(accountId);
      this.setData({ currentBill: bill });
    } catch (error) {
      console.error('加载当前账单失败:', error);
    }
  },

  async loadHistoryBills(accountId: string) {
    try {
      const result = await BillAPI.getBillList(accountId, 1, 10);
      this.setData({ historyBills: result.list });
    } catch (error) {
      console.error('加载历史账单失败:', error);
    }
  },

  goToPay() {
    if (!this.data.currentBill) return;
    
    wx.navigateTo({
      url: `/pages/water-fee/pay/pay?billId=${this.data.currentBill.billId}`
    });
  },

  viewBillDetail(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({
      title: '账单详情开发中',
      icon: 'none'
    });
  }
});

