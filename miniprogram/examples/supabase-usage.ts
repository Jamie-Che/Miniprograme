// miniprogram/examples/supabase-usage.ts
// Supabase API 使用示例

import { UserAPI, AccountAPI, BillAPI } from '../services/api-supabase';
import { RevenueAPI } from '../services/revenue-api';
import { getSupabaseClient, signOut } from '../services/supabase';

/**
 * 示例 1: 用户登录
 */
export async function exampleLogin() {
  try {
    // 获取微信登录 code
    const { code } = await wx.login();
    
    // 使用 code 登录
    const { token, userInfo } = await UserAPI.login(code);
    
    console.log('登录成功:', userInfo);
    console.log('Token:', token);
  } catch (error) {
    console.error('登录失败:', error);
    wx.showToast({ title: '登录失败', icon: 'none' });
  }
}

/**
 * 示例 2: 获取户号列表
 */
export async function exampleGetAccounts() {
  try {
    const accounts = await AccountAPI.getAccountList();
    console.log('户号列表:', accounts);
    return accounts;
  } catch (error) {
    console.error('获取户号列表失败:', error);
    wx.showToast({ title: '获取户号列表失败', icon: 'none' });
  }
}

/**
 * 示例 3: 绑定新户号
 */
export async function exampleBindAccount() {
  try {
    const account = await AccountAPI.bindAccount(
      '1234567890',  // 户号
      '张三',        // 用户名
      '北京市朝阳区xxx街道xxx号'  // 地址
    );
    
    console.log('绑定成功:', account);
    wx.showToast({ title: '绑定成功', icon: 'success' });
    return account;
  } catch (error) {
    console.error('绑定户号失败:', error);
    wx.showToast({ title: '绑定失败', icon: 'none' });
  }
}

/**
 * 示例 4: 获取账单列表
 */
export async function exampleGetBills(accountId: string) {
  try {
    const { list, total } = await BillAPI.getBillList(accountId, 1, 10);
    console.log('账单列表:', list);
    console.log('总数:', total);
    return { list, total };
  } catch (error) {
    console.error('获取账单列表失败:', error);
    wx.showToast({ title: '获取账单失败', icon: 'none' });
  }
}

/**
 * 示例 5: 获取当前未支付账单
 */
export async function exampleGetCurrentBill(accountId: string) {
  try {
    const bill = await BillAPI.getCurrentBill(accountId);
    if (bill) {
      console.log('当前账单:', bill);
      console.log('应付金额:', bill.totalAmount);
    } else {
      console.log('暂无未支付账单');
    }
    return bill;
  } catch (error) {
    console.error('获取当前账单失败:', error);
    wx.showToast({ title: '获取账单失败', icon: 'none' });
  }
}

/**
 * 示例 6: 添加营收记录
 */
export async function exampleAddRevenue() {
  try {
    const record = await RevenueAPI.addRecord({
      amount: 1000.50,
      category: 'sales',
      date: '2025-10-26',
      description: '产品销售收入',
      tags: ['产品A', '线上销售']
    });
    
    console.log('营收记录添加成功:', record);
    wx.showToast({ title: '添加成功', icon: 'success' });
    return record;
  } catch (error) {
    console.error('添加营收记录失败:', error);
    wx.showToast({ title: '添加失败', icon: 'none' });
  }
}

/**
 * 示例 7: 获取营收记录列表
 */
export async function exampleGetRevenueList() {
  try {
    const { list, total } = await RevenueAPI.getRecordList({
      startDate: '2025-10-01',
      endDate: '2025-10-31',
      page: 1,
      pageSize: 20
    });
    
    console.log('营收记录列表:', list);
    console.log('总数:', total);
    return { list, total };
  } catch (error) {
    console.error('获取营收记录失败:', error);
    wx.showToast({ title: '获取失败', icon: 'none' });
  }
}

/**
 * 示例 8: 获取营收统计
 */
export async function exampleGetRevenueStats() {
  try {
    const stats = await RevenueAPI.getStatistics({
      startDate: '2025-01-01',
      endDate: '2025-12-31'
    });
    
    console.log('营收统计:', stats);
    console.log('总收入:', stats.totalAmount);
    console.log('本月收入:', stats.monthlyAmount);
    console.log('本年收入:', stats.yearlyAmount);
    console.log('平均收入:', stats.avgAmount);
    console.log('分类统计:', stats.categoryStats);
    
    return stats;
  } catch (error) {
    console.error('获取营收统计失败:', error);
    wx.showToast({ title: '获取统计失败', icon: 'none' });
  }
}

/**
 * 示例 9: 更新营收记录
 */
export async function exampleUpdateRevenue(recordId: string) {
  try {
    const record = await RevenueAPI.updateRecord(recordId, {
      amount: 1200.00,
      description: '更新后的描述'
    });
    
    console.log('营收记录更新成功:', record);
    wx.showToast({ title: '更新成功', icon: 'success' });
    return record;
  } catch (error) {
    console.error('更新营收记录失败:', error);
    wx.showToast({ title: '更新失败', icon: 'none' });
  }
}

/**
 * 示例 10: 删除营收记录
 */
export async function exampleDeleteRevenue(recordId: string) {
  try {
    await RevenueAPI.deleteRecord(recordId);
    console.log('营收记录删除成功');
    wx.showToast({ title: '删除成功', icon: 'success' });
  } catch (error) {
    console.error('删除营收记录失败:', error);
    wx.showToast({ title: '删除失败', icon: 'none' });
  }
}

/**
 * 示例 11: 批量导入营收记录
 */
export async function exampleBatchImport() {
  try {
    const records = [
      {
        amount: 500,
        category: 'sales',
        date: '2025-10-25',
        description: '销售记录1'
      },
      {
        amount: 800,
        category: 'service',
        date: '2025-10-26',
        description: '服务记录1'
      },
      {
        amount: 1200,
        category: 'sales',
        date: '2025-10-27',
        description: '销售记录2'
      }
    ];
    
    const result = await RevenueAPI.batchImport(records);
    console.log('批量导入结果:', result);
    console.log('成功:', result.success);
    console.log('失败:', result.failed);
    
    wx.showToast({ 
      title: `导入成功 ${result.success} 条`, 
      icon: 'success' 
    });
    
    return result;
  } catch (error) {
    console.error('批量导入失败:', error);
    wx.showToast({ title: '导入失败', icon: 'none' });
  }
}

/**
 * 示例 12: 导出营收记录
 */
export async function exampleExportRevenue() {
  try {
    const records = await RevenueAPI.exportRecords({
      startDate: '2025-01-01',
      endDate: '2025-12-31'
    });
    
    console.log('导出记录数:', records.length);
    // 这里可以进一步处理导出逻辑，如生成 Excel 文件等
    
    return records;
  } catch (error) {
    console.error('导出失败:', error);
    wx.showToast({ title: '导出失败', icon: 'none' });
  }
}

/**
 * 示例 13: 直接使用 Supabase 客户端
 */
export async function exampleDirectQuery() {
  try {
    const client = getSupabaseClient();
    
    // 直接查询
    const { data, error } = await client
      .from('revenue_records')
      .select('*')
      .eq('category', 'sales')
      .order('date', { ascending: false })
      .limit(10);
    
    if (error) {
      throw error;
    }
    
    console.log('直接查询结果:', data);
    return data;
  } catch (error) {
    console.error('直接查询失败:', error);
    wx.showToast({ title: '查询失败', icon: 'none' });
  }
}

/**
 * 示例 14: 实时订阅（监听数据变化）
 */
export function exampleRealtimeSubscription() {
  const client = getSupabaseClient();
  
  // 订阅营收记录的变化
  const subscription = client
    .channel('revenue_changes')
    .on(
      'postgres_changes',
      {
        event: '*',  // 监听所有事件: INSERT, UPDATE, DELETE
        schema: 'public',
        table: 'revenue_records'
      },
      (payload) => {
        console.log('数据变化:', payload);
        
        // 根据事件类型处理
        switch (payload.eventType) {
          case 'INSERT':
            console.log('新增记录:', payload.new);
            wx.showToast({ title: '新增了营收记录', icon: 'none' });
            break;
          case 'UPDATE':
            console.log('更新记录:', payload.new);
            wx.showToast({ title: '营收记录已更新', icon: 'none' });
            break;
          case 'DELETE':
            console.log('删除记录:', payload.old);
            wx.showToast({ title: '营收记录已删除', icon: 'none' });
            break;
        }
      }
    )
    .subscribe();
  
  // 返回订阅对象，可以用于取消订阅
  return subscription;
}

/**
 * 示例 15: 取消订阅
 */
export async function exampleUnsubscribe(subscription: any) {
  await subscription.unsubscribe();
  console.log('已取消订阅');
}

/**
 * 示例 16: 用户登出
 */
export async function exampleSignOut() {
  try {
    await signOut();
    console.log('登出成功');
    wx.showToast({ title: '已登出', icon: 'success' });
    
    // 跳转到登录页
    wx.reLaunch({ url: '/pages/login/login' });
  } catch (error) {
    console.error('登出失败:', error);
    wx.showToast({ title: '登出失败', icon: 'none' });
  }
}

/**
 * 在页面中使用示例
 */
export const pageExample = {
  async onLoad() {
    // 页面加载时获取数据
    await exampleGetRevenueList();
    await exampleGetRevenueStats();
  },
  
  async handleLogin() {
    // 登录按钮点击
    await exampleLogin();
  },
  
  async handleAddRevenue() {
    // 添加营收记录
    await exampleAddRevenue();
    // 重新加载列表
    await exampleGetRevenueList();
  }
};

