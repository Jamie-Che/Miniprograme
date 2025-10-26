// pages/account/list/list.ts
import { AccountInfo } from '../../../types/water-system';
import { AccountAPI } from '../../../services/api';

interface PageData {
  accounts: AccountInfo[];
  loading: boolean;
}

Page<PageData>({
  data: {
    accounts: [],
    loading: false
  },

  onLoad() {
    this.loadAccounts();
  },

  onShow() {
    this.loadAccounts();
  },

  async loadAccounts() {
    this.setData({ loading: true });
    
    try {
      const accounts = await AccountAPI.getAccountList();
      this.setData({ accounts });
    } catch (error: any) {
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  selectAccount(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/account/detail/detail?id=${id}`
    });
  },

  async setDefault(e: any) {
    const { id } = e.currentTarget.dataset;
    
    try {
      await AccountAPI.setDefaultAccount(id);
      wx.setStorageSync('defaultAccountId', id);
      wx.showToast({
        title: '设置成功',
        icon: 'success'
      });
      this.loadAccounts();
    } catch (error: any) {
      wx.showToast({
        title: error.message || '设置失败',
        icon: 'none'
      });
    }
  },

  async unbind(e: any) {
    const { id } = e.currentTarget.dataset;
    
    const res = await wx.showModal({
      title: '确认解绑',
      content: '解绑后将无法查询该户号信息，确认解绑吗？'
    });

    if (res.confirm) {
      try {
        await AccountAPI.unbindAccount(id);
        wx.showToast({
          title: '解绑成功',
          icon: 'success'
        });
        this.loadAccounts();
      } catch (error: any) {
        wx.showToast({
          title: error.message || '解绑失败',
          icon: 'none'
        });
      }
    }
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/account/add/add'
    });
  }
});

