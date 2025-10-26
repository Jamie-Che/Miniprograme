// pages/user/settings/settings.ts
import { UserManager, UserInfo, UserSettings } from '../../../utils/user';

const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0';

Page({
  data: {
    loading: false,
    userInfo: {
      userId: '',
      nickName: '',
      avatarUrl: defaultAvatarUrl,
      phone: '',
      email: '',
      company: '',
      position: '',
      createdAt: '',
      updatedAt: '',
    } as UserInfo,
    settings: {
      theme: 'auto',
      language: 'zh-CN',
      notifications: {
        revenue: true,
        system: true,
      },
      privacy: {
        showProfile: true,
        allowAnalytics: true,
      },
    } as UserSettings,
    themeOptions: [
      { label: '跟随系统', value: 'auto' },
      { label: '浅色模式', value: 'light' },
      { label: '深色模式', value: 'dark' },
    ],
    languageOptions: [
      { label: '简体中文', value: 'zh-CN' },
      { label: 'English', value: 'en-US' },
    ],
    showUserInfoModal: false,
    showSettingsModal: false,
    tempUserInfo: {} as Partial<UserInfo>,
    errors: [] as string[],
  },

  onLoad() {
    this.loadUserData();
  },

  onShow() {
    this.loadUserData();
  },

  /**
   * 加载用户数据
   */
  loadUserData() {
    this.setData({ loading: true });

    try {
      const userInfo = UserManager.getUserInfo();
      const settings = UserManager.getUserSettings();

      this.setData({
        userInfo: userInfo || this.data.userInfo,
        settings,
        loading: false,
      });
    } catch (error) {
      console.error('加载用户数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'error',
      });
      this.setData({ loading: false });
    }
  },

  /**
   * 选择头像
   */
  onChooseAvatar(e: any) {
    const { avatarUrl } = e.detail;
    this.setData({
      'userInfo.avatarUrl': avatarUrl,
    });
    this.saveUserInfo({ avatarUrl });
  },

  /**
   * 显示用户信息编辑模态框
   */
  showUserInfoModal() {
    this.setData({
      showUserInfoModal: true,
      tempUserInfo: { ...this.data.userInfo },
      errors: [],
    });
  },

  /**
   * 隐藏用户信息编辑模态框
   */
  hideUserInfoModal() {
    this.setData({
      showUserInfoModal: false,
      tempUserInfo: {},
      errors: [],
    });
  },

  /**
   * 显示设置模态框
   */
  showSettingsModal() {
    this.setData({
      showSettingsModal: true,
    });
  },

  /**
   * 隐藏设置模态框
   */
  hideSettingsModal() {
    this.setData({
      showSettingsModal: false,
    });
  },

  /**
   * 输入框变化处理
   */
  onInputChange(e: any) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`tempUserInfo.${field}`]: value,
    });
  },

  /**
   * 保存用户信息
   */
  async saveUserInfo(userInfo?: Partial<UserInfo>) {
    const dataToSave = userInfo || this.data.tempUserInfo;
    
    // 验证用户信息
    const validation = UserManager.validateUserInfo(dataToSave);
    if (!validation.valid) {
      this.setData({ errors: validation.errors });
      return;
    }

    this.setData({ loading: true, errors: [] });

    try {
      const success = await UserManager.saveUserInfo(dataToSave);
      if (success) {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
        });
        this.loadUserData();
        this.hideUserInfoModal();
      } else {
        wx.showToast({
          title: '保存失败',
          icon: 'error',
        });
      }
    } catch (error) {
      console.error('保存用户信息失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error',
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 主题选择变化
   */
  onThemeChange(e: any) {
    const theme = this.data.themeOptions[e.detail.value].value as 'light' | 'dark' | 'auto';
    this.setData({
      'settings.theme': theme,
    });
    this.saveSettings({ theme });
  },

  /**
   * 语言选择变化
   */
  onLanguageChange(e: any) {
    const language = this.data.languageOptions[e.detail.value].value as 'zh-CN' | 'en-US';
    this.setData({
      'settings.language': language,
    });
    this.saveSettings({ language });
  },

  /**
   * 通知设置变化
   */
  onNotificationChange(e: any) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`settings.notifications.${type}`]: value,
    });
    
    this.saveSettings({
      notifications: {
        ...this.data.settings.notifications,
        [type]: value,
      },
    });
  },

  /**
   * 隐私设置变化
   */
  onPrivacyChange(e: any) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`settings.privacy.${type}`]: value,
    });
    
    this.saveSettings({
      privacy: {
        ...this.data.settings.privacy,
        [type]: value,
      },
    });
  },

  /**
   * 保存设置
   */
  async saveSettings(settings: Partial<UserSettings>) {
    try {
      const success = await UserManager.saveUserSettings(settings);
      if (success) {
        wx.showToast({
          title: '设置已保存',
          icon: 'success',
          duration: 1500,
        });
      }
    } catch (error) {
      console.error('保存设置失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error',
      });
    }
  },

  /**
   * 清除所有数据
   */
  clearAllData() {
    wx.showModal({
      title: '确认清除',
      content: '此操作将清除所有用户数据和设置，且无法恢复。确定要继续吗？',
      confirmText: '确定清除',
      confirmColor: '#ff4757',
      success: async (res) => {
        if (res.confirm) {
          this.setData({ loading: true });
          
          try {
            const success = await UserManager.clearUserData();
            if (success) {
              wx.showToast({
                title: '清除成功',
                icon: 'success',
              });
              
              // 重新加载数据
              setTimeout(() => {
                this.loadUserData();
              }, 1500);
            } else {
              wx.showToast({
                title: '清除失败',
                icon: 'error',
              });
            }
          } catch (error) {
            console.error('清除数据失败:', error);
            wx.showToast({
              title: '清除失败',
              icon: 'error',
            });
          } finally {
            this.setData({ loading: false });
          }
        }
      },
    });
  },

  /**
   * 导出数据
   */
  exportData() {
    try {
      const userInfo = UserManager.getUserInfo();
      const settings = UserManager.getUserSettings();
      
      const exportData = {
        userInfo,
        settings,
        exportTime: new Date().toISOString(),
      };

      wx.showModal({
        title: '导出数据',
        content: `数据已准备就绪。导出时间：${new Date().toLocaleString()}`,
        confirmText: '复制数据',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({
              data: JSON.stringify(exportData, null, 2),
              success: () => {
                wx.showToast({
                  title: '已复制到剪贴板',
                  icon: 'success',
                });
              },
            });
          }
        },
      });
    } catch (error) {
      console.error('导出数据失败:', error);
      wx.showToast({
        title: '导出失败',
        icon: 'error',
      });
    }
  },

  /**
   * 关于应用
   */
  showAbout() {
    wx.showModal({
      title: 'TinyPro 营收管理',
      content: '版本：1.0.0\n\n一个简单易用的营收管理小程序，帮助您记录和分析营收数据。',
      showCancel: false,
      confirmText: '知道了',
    });
  },
});