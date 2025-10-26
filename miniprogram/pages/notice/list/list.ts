// pages/notice/list/list.ts
import { Notice, NoticeType } from '../../../types/water-system';
import { NoticeAPI } from '../../../services/api';

interface PageData {
  tabs: Array<{ type: string; label: string }>;
  currentTab: string;
  notices: Notice[];
  loading: boolean;
}

Page<PageData>({
  data: {
    tabs: [
      { type: 'all', label: '全部' },
      { type: 'water_stop', label: '停水' },
      { type: 'water_quality', label: '水质' },
      { type: 'news', label: '新闻' }
    ],
    currentTab: 'all',
    notices: [],
    loading: false
  },

  onLoad() {
    this.loadNotices();
  },

  switchTab(e: any) {
    const { type } = e.currentTarget.dataset;
    this.setData({ currentTab: type });
    this.loadNotices();
  },

  async loadNotices() {
    this.setData({ loading: true });
    
    try {
      const type = this.data.currentTab === 'all' ? undefined : this.data.currentTab;
      const result = await NoticeAPI.getNoticeList(type, 1, 20);
      this.setData({ notices: result.list });
    } catch (error: any) {
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  viewDetail(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/notice/detail/detail?id=${id}`
    });
  }
});

