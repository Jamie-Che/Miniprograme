/**
 * RevenueManager 测试
 */

import { RevenueManager } from '../miniprogram/utils/revenue';
import { RevenueType } from '../miniprogram/types/revenue';
import { BusinessError } from '../miniprogram/types/errors';

describe('RevenueManager', () => {
  beforeEach(() => {
    // 每个测试前清空存储
    wx.clearStorageSync();
  });

  describe('getAllRecords', () => {
    it('应该返回空数组当没有记录时', async () => {
      const records = await RevenueManager.getAllRecords();
      expect(records).toEqual([]);
    });

    it('应该返回按创建时间倒序排列的记录', async () => {
      const record1 = {
        amount: 100,
        type: RevenueType.SALES,
        description: '记录1',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const record2 = {
        amount: 200,
        type: RevenueType.SERVICE,
        description: '记录2',
        date: '2024-01-02',
        userId: 'test_user'
      };

      await RevenueManager.addRecord(record1);
      await new Promise(resolve => setTimeout(resolve, 10)); // 确保时间戳不同
      await RevenueManager.addRecord(record2);

      const records = await RevenueManager.getAllRecords();
      expect(records).toHaveLength(2);
      expect(records[0].description).toBe('记录2'); // 最新的在前面
      expect(records[1].description).toBe('记录1');
    });
  });

  describe('addRecord', () => {
    it('应该成功添加新记录', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '测试记录',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const newRecord = await RevenueManager.addRecord(record);
      
      expect(newRecord).toHaveProperty('id');
      expect(newRecord).toHaveProperty('createTime');
      expect(newRecord).toHaveProperty('updateTime');
      expect(newRecord.amount).toBe(100);
      expect(newRecord.description).toBe('测试记录');
    });

    it('添加的记录应该被保存到存储', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '测试记录',
        date: '2024-01-01',
        userId: 'test_user'
      };

      await RevenueManager.addRecord(record);
      const records = await RevenueManager.getAllRecords();
      
      expect(records).toHaveLength(1);
      expect(records[0].description).toBe('测试记录');
    });

    it('应该为每条记录生成唯一ID', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '测试',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const record1 = await RevenueManager.addRecord(record);
      const record2 = await RevenueManager.addRecord(record);
      
      expect(record1.id).not.toBe(record2.id);
    });
  });

  describe('updateRecord', () => {
    it('应该成功更新现有记录', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '原始描述',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const addedRecord = await RevenueManager.addRecord(record);
      
      await RevenueManager.updateRecord(addedRecord.id, {
        description: '更新后的描述',
        amount: 200
      });

      const records = await RevenueManager.getAllRecords();
      expect(records[0].description).toBe('更新后的描述');
      expect(records[0].amount).toBe(200);
    });

    it('应该更新 updateTime', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '测试',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const addedRecord = await RevenueManager.addRecord(record);
      const originalUpdateTime = addedRecord.updateTime;
      
      await new Promise(resolve => setTimeout(resolve, 10));
      
      await RevenueManager.updateRecord(addedRecord.id, {
        description: '更新'
      });

      const records = await RevenueManager.getAllRecords();
      expect(records[0].updateTime).toBeGreaterThan(originalUpdateTime);
    });

    it('应该抛出错误当记录不存在时', async () => {
      await expect(
        RevenueManager.updateRecord('non-existent-id', { amount: 100 })
      ).rejects.toThrow(BusinessError);
    });
  });

  describe('deleteRecord', () => {
    it('应该成功删除现有记录', async () => {
      const record = {
        amount: 100,
        type: RevenueType.SALES,
        description: '测试',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const addedRecord = await RevenueManager.addRecord(record);
      
      await RevenueManager.deleteRecord(addedRecord.id);

      const records = await RevenueManager.getAllRecords();
      expect(records).toHaveLength(0);
    });

    it('应该只删除指定的记录', async () => {
      const record1 = {
        amount: 100,
        type: RevenueType.SALES,
        description: '记录1',
        date: '2024-01-01',
        userId: 'test_user'
      };

      const record2 = {
        amount: 200,
        type: RevenueType.SERVICE,
        description: '记录2',
        date: '2024-01-02',
        userId: 'test_user'
      };

      const added1 = await RevenueManager.addRecord(record1);
      const added2 = await RevenueManager.addRecord(record2);

      await RevenueManager.deleteRecord(added1.id);

      const records = await RevenueManager.getAllRecords();
      expect(records).toHaveLength(1);
      expect(records[0].description).toBe('记录2');
    });

    it('应该抛出错误当记录不存在时', async () => {
      await expect(
        RevenueManager.deleteRecord('non-existent-id')
      ).rejects.toThrow(BusinessError);
    });
  });

  describe('queryRecords', () => {
    beforeEach(async () => {
      // 添加测试数据
      await RevenueManager.addRecord({
        amount: 100,
        type: RevenueType.SALES,
        description: '销售1',
        date: '2024-01-01',
        userId: 'test_user'
      });

      await RevenueManager.addRecord({
        amount: 200,
        type: RevenueType.SERVICE,
        description: '服务1',
        date: '2024-01-15',
        userId: 'test_user'
      });

      await RevenueManager.addRecord({
        amount: 300,
        type: RevenueType.SALES,
        description: '销售2',
        date: '2024-02-01',
        userId: 'test_user'
      });
    });

    it('应该返回所有记录当没有筛选条件时', async () => {
      const result = await RevenueManager.queryRecords({});
      expect(result.list).toHaveLength(3);
      expect(result.total).toBe(3);
    });

    it('应该按类型筛选记录', async () => {
      const result = await RevenueManager.queryRecords({
        type: RevenueType.SALES
      });
      expect(result.list).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('应该按日期范围筛选记录', async () => {
      const result = await RevenueManager.queryRecords({
        startDate: '2024-01-10',
        endDate: '2024-01-20'
      });
      expect(result.list).toHaveLength(1);
      expect(result.list[0].description).toBe('服务1');
    });

    it('应该支持分页', async () => {
      const result = await RevenueManager.queryRecords({
        page: 1,
        pageSize: 2
      });
      expect(result.list).toHaveLength(2);
      expect(result.hasMore).toBe(true);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(2);
    });
  });

  describe('getStats', () => {
    it('应该返回零统计当没有记录时', async () => {
      const stats = await RevenueManager.getStats();
      
      expect(stats.totalAmount).toBe(0);
      expect(stats.monthlyAmount).toBe(0);
      expect(stats.yearlyAmount).toBe(0);
      expect(stats.recordCount).toBe(0);
      expect(stats.avgAmount).toBe(0);
      expect(stats.typeStats).toEqual([]);
    });

    it('应该正确计算总金额', async () => {
      await RevenueManager.addRecord({
        amount: 100,
        type: RevenueType.SALES,
        description: '测试1',
        date: '2024-01-01',
        userId: 'test_user'
      });

      await RevenueManager.addRecord({
        amount: 200,
        type: RevenueType.SERVICE,
        description: '测试2',
        date: '2024-01-02',
        userId: 'test_user'
      });

      const stats = await RevenueManager.getStats();
      expect(stats.totalAmount).toBe(300);
      expect(stats.recordCount).toBe(2);
      expect(stats.avgAmount).toBe(150);
    });

    it('应该按类型统计', async () => {
      await RevenueManager.addRecord({
        amount: 100,
        type: RevenueType.SALES,
        description: '销售1',
        date: '2024-01-01',
        userId: 'test_user'
      });

      await RevenueManager.addRecord({
        amount: 200,
        type: RevenueType.SALES,
        description: '销售2',
        date: '2024-01-02',
        userId: 'test_user'
      });

      await RevenueManager.addRecord({
        amount: 100,
        type: RevenueType.SERVICE,
        description: '服务1',
        date: '2024-01-03',
        userId: 'test_user'
      });

      const stats = await RevenueManager.getStats();
      const salesStats = stats.typeStats.find(s => s.type === RevenueType.SALES);
      const serviceStats = stats.typeStats.find(s => s.type === RevenueType.SERVICE);

      expect(salesStats).toBeDefined();
      expect(salesStats!.amount).toBe(300);
      expect(salesStats!.count).toBe(2);
      expect(salesStats!.percentage).toBeCloseTo(75, 1);

      expect(serviceStats).toBeDefined();
      expect(serviceStats!.amount).toBe(100);
      expect(serviceStats!.count).toBe(1);
      expect(serviceStats!.percentage).toBeCloseTo(25, 1);
    });
  });
});

