// miniprogram/config/env.ts
// 环境配置管理

/**
 * 环境类型
 */
export type Environment = 'development' | 'production';

/**
 * 环境配置接口
 */
interface EnvironmentConfig {
  env: Environment;
  debug: boolean;
  apiTimeout: number;
  uploadTimeout: number;
}

/**
 * 当前环境（可以根据需要切换）
 * 生产环境请改为 'production'
 */
const CURRENT_ENV: Environment = 'development';

/**
 * 环境配置
 */
const ENV_CONFIG: Record<Environment, EnvironmentConfig> = {
  development: {
    env: 'development',
    debug: true,
    apiTimeout: 30000,
    uploadTimeout: 60000
  },
  production: {
    env: 'production',
    debug: false,
    apiTimeout: 15000,
    uploadTimeout: 30000
  }
};

/**
 * 获取当前环境配置
 */
export function getEnvConfig(): EnvironmentConfig {
  return ENV_CONFIG[CURRENT_ENV];
}

/**
 * 判断是否为开发环境
 */
export function isDevelopment(): boolean {
  return CURRENT_ENV === 'development';
}

/**
 * 判断是否为生产环境
 */
export function isProduction(): boolean {
  return CURRENT_ENV === 'production';
}

/**
 * 日志工具
 */
export const Logger = {
  /**
   * 调试日志（仅开发环境）
   */
  debug(...args: any[]) {
    if (isDevelopment()) {
      console.log('[DEBUG]', ...args);
    }
  },

  /**
   * 信息日志
   */
  info(...args: any[]) {
    console.log('[INFO]', ...args);
  },

  /**
   * 警告日志
   */
  warn(...args: any[]) {
    console.warn('[WARN]', ...args);
  },

  /**
   * 错误日志
   */
  error(...args: any[]) {
    console.error('[ERROR]', ...args);
  }
};

