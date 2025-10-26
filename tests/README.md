# 测试说明

## 测试覆盖范围

本项目包含以下核心模块的单元测试：

### 1. Validator（验证器）
- ✅ 金额验证
- ✅ 描述验证
- ✅ 日期验证
- ✅ 用户ID验证
- ✅ 营收类型验证
- ✅ 完整表单验证

### 2. RevenueManager（营收管理器）
- ✅ 获取所有记录
- ✅ 添加记录
- ✅ 更新记录
- ✅ 删除记录
- ✅ 查询记录（筛选、分页）
- ✅ 获取统计数据

## 运行测试

### 安装依赖

```bash
npm install
```

### 运行所有测试

```bash
npm test
```

### 监听模式（开发时使用）

```bash
npm run test:watch
```

### 生成覆盖率报告

```bash
npm run test:coverage
```

覆盖率报告会生成在 `coverage/` 目录中，打开 `coverage/lcov-report/index.html` 查看详细报告。

## 测试结构

```
tests/
├── setup.ts                    # 测试环境设置（模拟微信API）
├── validator.test.ts           # 验证器测试
├── revenue-manager.test.ts     # 营收管理器测试
└── README.md                   # 测试说明（本文件）
```

## 测试约定

### 测试文件命名
- 测试文件以 `.test.ts` 结尾
- 文件名与被测试模块对应

### 测试组织
- 使用 `describe` 组织测试套件
- 使用 `it` 或 `test` 编写测试用例
- 每个测试用例应该独立、可重复

### 测试覆盖目标
- 核心业务逻辑：> 80%
- 工具函数：> 90%
- 类型定义：无需测试

## 注意事项

### 微信 API 模拟
- `wx` 对象在 `setup.ts` 中被模拟
- 存储使用 Map 实现，每个测试前会清空
- `wx.showToast` 和 `wx.showModal` 已被 mock

### 异步测试
- 使用 `async/await` 处理异步操作
- 确保异步操作完成后再进行断言

### 时间相关测试
- 某些测试需要等待以确保时间戳不同
- 使用 `setTimeout` 创建时间间隔

## 添加新测试

### 1. 创建测试文件

```bash
touch tests/your-module.test.ts
```

### 2. 编写测试

```typescript
import { YourModule } from '../miniprogram/utils/your-module';

describe('YourModule', () => {
  it('should do something', () => {
    expect(YourModule.method()).toBe(expected);
  });
});
```

### 3. 运行测试

```bash
npm test
```

## CI/CD 集成

可以在 CI/CD 流程中添加以下步骤：

```yaml
- name: Run tests
  run: npm test

- name: Generate coverage
  run: npm run test:coverage

- name: Upload coverage
  uses: codecov/codecov-action@v3
```

## 参考资源

- [Jest 文档](https://jestjs.io/)
- [ts-jest 文档](https://kulshekhar.github.io/ts-jest/)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

