// utils/user.ts
// 用户信息管理工具类

export interface UserInfo {
  userId: string;
  nickName: string;
  avatarUrl: string;
  phone?: string;
  email?: string;
  company?: string;
  position?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  language: 'zh-CN' | 'en-US';
  notifications: {
    revenue: boolean;
    system: boolean;
  };
  privacy: {
    showProfile: boolean;
    allowAnalytics: boolean;
  };
}

const USER_INFO_KEY = 'user_info';
const USER_SETTINGS_KEY = 'user_settings';

export class UserManager {
  /**
   * 获取用户信息
   */
  static getUserInfo(): UserInfo | null {
    try {
      const userInfoStr = wx.getStorageSync(USER_INFO_KEY);
      if (userInfoStr) {
        return JSON.parse(userInfoStr);
      }
      return null;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return null;
    }
  }

  /**
   * 保存用户信息
   */
  static saveUserInfo(userInfo: Partial<UserInfo>): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const existingInfo = this.getUserInfo();
        const now = new Date().toISOString();
        
        const newUserInfo: UserInfo = {
          userId: existingInfo?.userId || this.generateUserId(),
          nickName: userInfo.nickName || existingInfo?.nickName || '',
          avatarUrl: userInfo.avatarUrl || existingInfo?.avatarUrl || '',
          phone: userInfo.phone || existingInfo?.phone || '',
          email: userInfo.email || existingInfo?.email || '',
          company: userInfo.company || existingInfo?.company || '',
          position: userInfo.position || existingInfo?.position || '',
          createdAt: existingInfo?.createdAt || now,
          updatedAt: now,
        };

        wx.setStorage({
          key: USER_INFO_KEY,
          data: JSON.stringify(newUserInfo),
          success: () => resolve(true),
          fail: (error) => {
            console.error('保存用户信息失败:', error);
            resolve(false);
          }
        });
      } catch (error) {
        console.error('保存用户信息失败:', error);
        resolve(false);
      }
    });
  }

  /**
   * 获取用户设置
   */
  static getUserSettings(): UserSettings {
    try {
      const settingsStr = wx.getStorageSync(USER_SETTINGS_KEY);
      if (settingsStr) {
        return JSON.parse(settingsStr);
      }
      return this.getDefaultSettings();
    } catch (error) {
      console.error('获取用户设置失败:', error);
      return this.getDefaultSettings();
    }
  }

  /**
   * 保存用户设置
   */
  static saveUserSettings(settings: Partial<UserSettings>): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const existingSettings = this.getUserSettings();
        const newSettings: UserSettings = {
          ...existingSettings,
          ...settings,
        };

        wx.setStorage({
          key: USER_SETTINGS_KEY,
          data: JSON.stringify(newSettings),
          success: () => resolve(true),
          fail: (error) => {
            console.error('保存用户设置失败:', error);
            resolve(false);
          }
        });
      } catch (error) {
        console.error('保存用户设置失败:', error);
        resolve(false);
      }
    });
  }

  /**
   * 获取默认设置
   */
  private static getDefaultSettings(): UserSettings {
    return {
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
    };
  }

  /**
   * 生成用户ID
   */
  private static generateUserId(): string {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `user_${timestamp}_${randomStr}`;
  }

  /**
   * 清除用户数据
   */
  static clearUserData(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        wx.removeStorage({
          key: USER_INFO_KEY,
          success: () => {
            wx.removeStorage({
              key: USER_SETTINGS_KEY,
              success: () => resolve(true),
              fail: () => resolve(false)
            });
          },
          fail: () => resolve(false)
        });
      } catch (error) {
        console.error('清除用户数据失败:', error);
        resolve(false);
      }
    });
  }

  /**
   * 验证用户信息
   */
  static validateUserInfo(userInfo: Partial<UserInfo>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (userInfo.nickName && userInfo.nickName.length > 20) {
      errors.push('昵称不能超过20个字符');
    }

    if (userInfo.phone && !/^1[3-9]\d{9}$/.test(userInfo.phone)) {
      errors.push('请输入正确的手机号码');
    }

    if (userInfo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userInfo.email)) {
      errors.push('请输入正确的邮箱地址');
    }

    if (userInfo.company && userInfo.company.length > 50) {
      errors.push('公司名称不能超过50个字符');
    }

    if (userInfo.position && userInfo.position.length > 30) {
      errors.push('职位不能超过30个字符');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 获取用户ID
   */
  static getUserId(): string {
    const userInfo = this.getUserInfo();
    if (userInfo?.userId) {
      return userInfo.userId;
    }
    
    // 如果没有用户信息，生成一个新的用户ID
    const userId = this.generateUserId();
    this.saveUserInfo({ userId });
    return userId;
  }

  /**
   * 检查是否已完成用户信息设置
   */
  static isUserInfoComplete(): boolean {
    const userInfo = this.getUserInfo();
    return !!(userInfo?.nickName && userInfo?.avatarUrl);
  }

  /**
   * 格式化用户信息显示
   */
  static formatUserDisplay(userInfo: UserInfo): string {
    if (userInfo.nickName) {
      return userInfo.nickName;
    }
    return '未设置昵称';
  }
}