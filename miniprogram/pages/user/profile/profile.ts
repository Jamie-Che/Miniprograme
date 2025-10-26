// pages/user/profile/profile.ts
import { UserInfo } from '../../../types/water-system';
import { UserAPI, MessageAPI } from '../../../services/api';

interface PageData {
  userInfo: Partial<UserInfo>;
  unreadCount: number;
}

Page<PageData>({
  data: {
    userInfo: {
      nickName: '',
      avatarUrl: '/assets/icons/user.png',
      phone: ''
    },
    unreadCount: 0
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadUnreadCount();
  },

  async loadData() {
    try {
      const userInfo = await UserAPI.getUserInfo();
      this.setData({ userInfo });
      
      await this.loadUnreadCount();
    } catch (error: any) {
      console.error('加载用户信息失败:', error);
    }
  },

  async loadUnreadCount() {
    try {
      const result = await MessageAPI.getMessageList(1, 1);
      this.setData({ unreadCount: result.unreadCount });
    } catch (error) {
      console.error('加载未读消息数失败:', error);
    }
  },

  goToAccountList() {
    wx.navigateTo({
      url: '/pages/account/list/list'
    });
  },

  goToMessages() {
    wx.navigateTo({
      url: '/pages/user/messages/messages'
    });
  },

  goToPayHistory() {
    wx.navigateTo({
      url: '/pages/water-fee/history/history'
    });
  },

  goToInvoice() {
    wx.navigateTo({
      url: '/pages/water-fee/invoice/invoice'
    });
  },

  goToBusinessProgress() {
    wx.navigateTo({
      url: '/pages/business/progress/progress'
    });
  },

  goToSettings() {
    wx.navigateTo({
      url: '/pages/user/settings/settings'
    });
  }
});

