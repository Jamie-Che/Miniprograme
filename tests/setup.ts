/**
 * Jest 测试环境设置
 * 模拟微信小程序 API
 */

// 模拟存储
const storage = new Map<string, any>();

// 模拟 wx API
(global as any).wx = {
  getStorageSync: (key: string) => {
    return storage.get(key);
  },
  
  setStorageSync: (key: string, value: any) => {
    storage.set(key, value);
  },
  
  removeStorageSync: (key: string) => {
    storage.delete(key);
  },
  
  clearStorageSync: () => {
    storage.clear();
  },
  
  showToast: jest.fn((options: any) => {
    console.log('[Mock Toast]', options.title);
  }),
  
  showModal: jest.fn((options: any) => {
    // 默认返回 confirm
    if (options.success) {
      options.success({ confirm: true, cancel: false });
    }
  }),
  
  navigateTo: jest.fn(),
  navigateBack: jest.fn(),
  switchTab: jest.fn(),
  
  login: jest.fn((options: any) => {
    if (options.success) {
      options.success({ code: 'mock_code' });
    }
  }),
  
  getSystemInfoSync: jest.fn(() => ({
    platform: 'devtools',
    windowWidth: 375,
    windowHeight: 667,
    safeArea: { top: 0, bottom: 667, left: 0, right: 375 }
  })),
  
  getMenuButtonBoundingClientRect: jest.fn(() => ({
    left: 280,
    right: 368,
    top: 24,
    bottom: 56,
    width: 88,
    height: 32
  }))
};

// 在每个测试前清理存储
beforeEach(() => {
  storage.clear();
  jest.clearAllMocks();
});

