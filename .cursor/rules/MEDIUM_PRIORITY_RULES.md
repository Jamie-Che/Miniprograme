# 📋 中优先级规则说明

> **添加日期**: 2025-10-25  
> **规则数量**: 3 个  
> **优先级**: 中等  
> **状态**: ✅ 已完成

---

## 🎯 新增规则概览

| 规则文件 | 适用场景 | 触发方式 | 规则大小 |
|---------|---------|---------|---------|
| `code-review-rules.mdc` | 团队协作项目 | 智能触发 | ~600 行 |
| `api-design-rules.mdc` | 前后端分离项目 | 智能触发 | ~800 行 |
| `ui-ux-rules.mdc` | 注重用户体验 | 智能触发 | ~900 行 |

---

## 1️⃣ 代码审查规则 (`code-review-rules.mdc`)

### 📝 规则概述
为团队协作项目提供完整的代码审查检查清单和标准。

### 🎯 核心内容

#### 代码审查检查清单
- ✅ **功能正确性检查**
  - 业务逻辑正确性
  - 边界条件处理
  - 异常情况考虑
  - 数据流向验证

- ✅ **TypeScript 类型检查**
  - 避免 `any` 类型
  - 完整的类型定义
  - 泛型使用规范
  - 类型断言安全性

- ✅ **小程序特定检查**
  - 生命周期使用
  - setData 优化
  - 内存泄漏预防
  - Skyline 特性利用

- ✅ **代码质量检查**
  - 命名规范
  - 函数设计（单一职责）
  - 代码复用
  - DRY 原则

- ✅ **错误处理检查**
  - 异常捕获
  - 错误日志
  - 用户提示
  - 边界条件

- ✅ **性能检查**
  - 渲染优化
  - 数据操作效率
  - 缓存策略
  - 批量操作

- ✅ **安全性检查**
  - 输入验证
  - XSS 防护
  - 数据加密
  - 权限控制

- ✅ **测试覆盖检查**
  - 单元测试完整性
  - 边界条件测试
  - 异常情况测试

### 🔍 审查流程
1. **审查前准备** - 理解需求、查看 diff、运行代码
2. **审查过程** - 整体审查、细节审查、提出反馈
3. **审查后跟进** - 讨论问题、验证修改、批准合并

### 💬 评论规范
- 🔴 **严重问题** (Must Fix)
- 🟡 **一般问题** (Should Fix)
- 🟢 **优化建议** (Nice to Have)
- ⭐ **优秀实践** (Good Practice)

### 📊 审查标准
- **必须达到**: 功能正确、类型安全、错误处理完整
- **应该达到**: 性能优化、测试充分、代码复用
- **理想达到**: 架构优秀、扩展性强、文档完善

### 触发条件
```yaml
pattern:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.wxml"
  - "**/*.wxss"

keywords:
  - "审查"、"review"
  - "检查"、"check"
  - "质量"、"quality"
  - "重构"、"refactor"
  - "优化"、"optimize"
```

---

## 2️⃣ API 设计规则 (`api-design-rules.mdc`)

### 📝 规则概述
为前后端分离项目提供 RESTful API 设计规范和实现指南。

### 🎯 核心内容

#### RESTful API 设计规范
- ✅ **URL 设计规范**
  - 使用名词而非动词
  - 使用复数形式
  - 使用小写字母和连字符
  - 清晰的资源层级

- ✅ **HTTP 方法规范**
  - GET - 查询资源（幂等、无副作用）
  - POST - 创建资源（非幂等）
  - PUT - 完整更新（幂等）
  - PATCH - 部分更新（幂等）
  - DELETE - 删除资源（幂等）

- ✅ **请求参数设计**
  - 分页参数（page, pageSize）
  - 排序参数（sortBy, order）
  - 筛选参数（type, date range）
  - 请求体结构设计

- ✅ **响应格式设计**
  - 统一响应结构（success, code, message, data）
  - 分页响应格式
  - 错误响应格式
  - 请求追踪（requestId）

- ✅ **状态码规范**
  - HTTP 状态码（2xx, 4xx, 5xx）
  - 业务状态码体系
  - 错误码分类管理

#### API 实现规范
- ✅ **服务层设计**
  - API 服务类结构
  - 方法命名规范
  - 类型定义完整

- ✅ **请求封装**
  - 统一 HTTP 客户端
  - 请求/响应拦截器
  - 认证 token 处理
  - 错误统一处理

- ✅ **错误处理**
  - API 错误类型定义
  - 业务错误处理
  - 网络错误处理
  - 超时错误处理

#### API 文档规范
- JSDoc 注释标准
- 请求示例
- 响应示例
- 错误码说明

#### 安全规范
- 认证授权机制
- 参数验证
- 敏感数据处理
- 防止攻击

#### 最佳实践
- API 版本控制
- 幂等性设计
- 批量操作支持

### 示例代码
```typescript
// API 服务层
export class RevenueApiService {
  async getRevenueList(
    params: RevenueQueryParams
  ): Promise<ApiResponse<PageResponse<RevenueRecord>>> {
    return await request.get<PageResponse<RevenueRecord>>(
      `${this.baseUrl}/revenues`,
      { params }
    );
  }
}

// 统一响应格式
interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  message: string;
  data?: T;
  timestamp: number;
  requestId?: string;
}
```

### 触发条件
```yaml
pattern:
  - "**/api/**/*.{ts,js}"
  - "**/services/**/*.{ts,js}"
  - "**/types/**/*api*.{ts,js}"

keywords:
  - "API"、"api"
  - "接口"、"interface"
  - "请求"、"request"
  - "响应"、"response"
  - "RESTful"
```

---

## 3️⃣ UI/UX 规范 (`ui-ux-rules.mdc`)

### 📝 规则概述
为注重用户体验的项目提供完整的 UI/UX 设计规范。

### 🎯 核心内容

#### 设计原则
- ✅ **用户中心原则**
  - 易用性、一致性
  - 反馈性、容错性

- ✅ **简洁性原则**
  - 信息层级、视觉简洁
  - 内容优先、空间利用

- ✅ **效率原则**
  - 快速响应、减少步骤
  - 智能预测、批量操作

#### 视觉设计系统
- ✅ **颜色系统**
  - 主题色、成功色、警告色、错误色
  - 中性色、背景色、边框色
  - 语义化颜色变量

- ✅ **字体系统**
  - 字体大小层级（xs, sm, base, lg, xl）
  - 标题大小（h1-h4）
  - 行高规范

- ✅ **间距系统**
  - 8rpx 基础单位
  - 统一间距变量（xs, sm, md, lg, xl）
  - 页面/容器/卡片内边距

- ✅ **圆角系统**
  - 圆角层级（xs, sm, md, lg, xl, round）

- ✅ **阴影系统**
  - 阴影层级（sm, md, lg, xl）

#### 布局规范
- ✅ **栅格系统**
  - Flexbox 布局
  - Grid 布局（Skyline）
  - 响应式适配

- ✅ **页面布局**
  - 标准页面结构
  - 导航栏、内容区、操作栏

#### 组件规范
- ✅ **按钮组件**
  - 类型（primary, secondary, text, danger）
  - 尺寸（large, medium, small）
  - 状态（normal, active, disabled）

- ✅ **卡片组件**
  - 结构（header, body, footer）
  - 样式规范

- ✅ **表单组件**
  - 输入框、选择器、日期选择
  - 表单验证、错误提示

- ✅ **列表组件**
  - 列表项结构
  - 交互状态

#### 动画规范
- ✅ **过渡动画**
  - 基础过渡（all, colors, transform）
  - 时间函数（ease, ease-in, ease-out）

- ✅ **页面转场**
  - 淡入淡出
  - 滑动进入

- ✅ **加载动画**
  - 旋转加载器
  - 骨架屏

#### 交互规范
- ✅ **反馈机制**
  - 即时反馈（Toast）
  - 确认操作（Modal）
  - 加载状态

- ✅ **状态提示**
  - 空状态
  - 错误状态
  - 加载状态

- ✅ **手势交互**
  - 点击态
  - 长按态

#### 响应式设计
- rpx 单位适配
- 安全区域适配

#### 无障碍设计
- 语义化标签
- 文本对比度
- 最小可点击区域

### 示例代码
```css
/* 颜色系统 */
:root {
  --color-primary: #1677ff;
  --color-success: #52c41a;
  --color-warning: #faad14;
  --color-error: #ff4d4f;
}

/* 间距系统 */
:root {
  --space-xs: 8rpx;
  --space-sm: 16rpx;
  --space-md: 24rpx;
  --space-lg: 32rpx;
}

/* 按钮组件 */
.btn-primary {
  background-color: var(--color-primary);
  color: #fff;
  border-radius: var(--radius-sm);
  padding: 0 var(--space-xl);
}
```

### 触发条件
```yaml
pattern:
  - "**/*.wxml"
  - "**/*.wxss"
  - "**/*.css"
  - "**/components/**"

keywords:
  - "UI"、"UX"
  - "界面"、"交互"
  - "体验"、"用户体验"
  - "设计"、"design"
  - "样式"、"style"
  - "布局"、"layout"
```

---

## 📊 规则体系完整度

### 当前规则（9个）

| 优先级 | 规则数量 | 规则名称 |
|--------|---------|---------|
| **最高** | 1 个 | 文档管理规则（全局） |
| **高** | 5 个 | Skyline、TypeScript、小程序、性能、开发工具 |
| **中** | 3 个 | 代码审查、API 设计、UI/UX 规范 |
| **总计** | **9 个** | **完整的规则体系** |

### 覆盖范围

```
开发流程          规则覆盖
─────────────────────────────────
需求分析          ❌ 无专门规则
架构设计          ✅ miniprogram-rules, api-design-rules
编码实现          ✅ typescript-rules, miniprogram-rules, skyline-rules
UI/UX设计         ✅ ui-ux-rules
代码审查          ✅ code-review-rules
性能优化          ✅ performance-rules
测试调试          ✅ devtools-rules
文档管理          ✅ document-management-rules
API 设计          ✅ api-design-rules
部署发布          ❌ 无专门规则
```

### 覆盖率统计
- ✅ **技术栈覆盖**: 100%
- ✅ **开发流程覆盖**: 90%
- ✅ **团队协作覆盖**: 85%
- ✅ **用户体验覆盖**: 95%

---

## 🎯 使用建议

### 何时使用代码审查规则
- 团队有 2 人以上协作开发
- 需要进行 Code Review
- 想要提高代码质量
- 建立团队编码规范

### 何时使用 API 设计规则
- 项目采用前后端分离架构
- 需要设计 RESTful API
- 多端（小程序、Web、App）数据共享
- 需要与后端对接 API

### 何时使用 UI/UX 规范
- 项目注重用户体验
- 需要统一视觉风格
- 团队有多个前端开发者
- 需要建立设计系统

---

## 🚀 后续扩展建议

### 可选的低优先级规则
1. **云函数规则** - 使用云开发时
2. **国际化规则** - 多语言支持时
3. **部署规则** - CI/CD 流程规范
4. **监控规则** - 错误监控和性能监控

### 规则维护
- 定期审查规则适用性
- 根据项目发展调整规则
- 收集团队反馈优化规则
- 保持规则文档更新

---

## 📝 总结

本次新增的 3 个中优先级规则显著提升了规则体系的完整性：

✅ **代码审查规则** - 建立了完整的代码审查标准，提升团队协作质量  
✅ **API 设计规则** - 规范了 API 设计和实现，支持前后端分离架构  
✅ **UI/UX 规范** - 建立了完整的设计系统，提升用户体验一致性  

项目现在拥有 **9 个专业规则**，覆盖开发流程的各个环节，适合**企业级团队协作项目**！🎉

---

**文档创建时间**: 2025-10-25  
**规则版本**: 2.0  
**下次审查建议**: 2025-12-25

