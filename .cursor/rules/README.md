# 📋 TinyPro 项目开发规则总览

## 🎯 规则文件结构

本项目包含以下分类的 mdc 规则文件：

### 1. 🎯 Skyline 特有规则 (`skyline-rules.mdc`)
- **渲染引擎相关**
  - Skyline 渲染模式专属组件使用规范
  - 高性能列表组件使用规则
  - 自定义组件在 Skyline 下的特殊要求
  - 渲染性能优化准则

- **样式与布局**
  - Skyline 支持的 CSS 特性使用规范
  - 布局引擎差异处理规则
  - 动画实现标准
  - 响应式设计适配要求

### 2. 🔷 TypeScript 特定规则 (`typescript-rules.mdc`)
- **类型系统规范**
  - 接口定义和类型声明标准
  - 泛型使用规范
  - 枚举和联合类型应用规则
  - 类型守卫和类型断言使用准则

- **代码质量**
  - 严格类型检查配置
  - 空值安全处理规范
  - 异步操作类型定义
  - 第三方库类型声明要求

### 3. 📱 小程序架构规则 (`miniprogram-rules.mdc`)
- **组件开发规范**
  - 组合式 API 使用标准
  - 响应式数据管理规则
  - 自定义 Hooks 开发规范
  - 组件间通信类型安全要求

- **状态管理**
  - TypeScript 集成状态管理规范
  - 数据类型持久化规则
  - 状态更新类型安全检查
  - 不可变数据操作标准

### 4. 🚀 性能优化规则 (`performance-rules.mdc`)
- **Skyline 性能规范**
  - 列表渲染优化规则
  - 内存使用监控标准
  - 渲染层级控制要求
  - 事件处理优化指南

- **TypeScript 编译优化**
  - 类型编译配置规范
  - 代码分割和懒加载规则
  - 打包体积控制标准
  - 运行时类型检查配置

### 5. 🔧 开发工具规则 (`devtools-rules.mdc`)
- **开发环境**
  - TypeScript 配置统一标准
  - 热重载和调试规范
  - 代码生成模板规则
  - 自动化测试类型要求

- **代码维护**
  - 类型文档生成规范
  - 代码重构安全规则
  - 依赖管理类型检查
  - 版本兼容性类型验证

### 6. 📄 文档管理规则 (`document-management-rules.mdc`) 🔴 全局规则
- **文档生成限制**
  - 禁止主动生成任何 Markdown 文档
  - 只在用户明确要求时创建文档
  - 必要的控制性文档需询问后更新
  - 优先使用代码注释和口头说明

- **沟通原则**
  - 用对话方式说明，不生成文档
  - 代码即文档，注释承担说明职责
  - 引用现有资源，避免重复文档
  - 简洁的任务完成说明

### 7. 📝 代码审查规则 (`code-review-rules.mdc`)
- **审查检查清单**
  - 功能正确性检查
  - TypeScript 类型检查
  - 小程序特定检查
  - 代码质量检查
  - 错误处理检查
  - 性能检查
  - 安全性检查
  - 测试覆盖检查

- **审查标准**
  - 评论分类规范（严重/一般/优化/赞）
  - 代码必须/应该/理想达到的标准
  - 审查流程和跟进机制

### 8. 🌐 API 设计规则 (`api-design-rules.mdc`)
- **RESTful API 规范**
  - URL 设计规范
  - HTTP 方法规范
  - 请求参数设计
  - 响应格式设计
  - 状态码规范

- **API 实现**
  - API 服务层设计
  - 统一请求封装
  - 错误处理机制
  - 安全规范

### 9. 🎨 UI/UX 规范 (`ui-ux-rules.mdc`)
- **视觉设计系统**
  - 颜色系统
  - 字体系统
  - 间距系统
  - 圆角和阴影系统

- **组件规范**
  - 按钮、卡片、表单、列表组件
  - 动画和过渡效果
  - 交互反馈机制
  - 响应式和无障碍设计

## ⚡ 规则触发优化

为了提高开发效率和降低资源消耗，所有规则文件都配置了智能触发条件，而非总是应用。规则会根据以下条件自动激活：

### 触发机制说明

每个规则文件包含两类触发条件：

#### 1. **文件模式匹配（pattern）**
- 当编辑或查看匹配的文件类型时自动激活
- 使用 glob 模式匹配文件路径
- 支持多种文件扩展名匹配

#### 2. **关键词触发（keywords）**
- 当用户提问或操作包含特定关键词时激活
- 支持中英文关键词
- 涵盖功能相关的常用术语

### 各规则触发条件

| 规则文件 | 文件模式 | 关键词示例 |
|---------|---------|-----------|
| **devtools-rules.mdc** | `*.test.ts`, `*.spec.js`, `tsconfig.json` | 测试、调试、重构、文档、JSDoc |
| **miniprogram-rules.mdc** | `*.wxml`, `pages/**`, `components/**` | 小程序、页面、组件、生命周期、事件 |
| **performance-rules.mdc** | `pages/**`, `components/**`, `*.ts` | 性能、优化、卡顿、内存、渲染、打包 |
| **skyline-rules.mdc** | `app.json`, `pages/**`, `components/**` | skyline、渲染、样式、布局、动画 |
| **typescript-rules.mdc** | `*.ts`, `*.d.ts`, `typings/**` | 类型、接口、泛型、枚举、异步 |
| **document-management-rules.mdc** 🔴 | **全局应用** | **总是生效**（最高优先级） |
| **code-review-rules.mdc** | `**/*.ts`, `**/*.wxml` | 审查、review、检查、重构、优化 |
| **api-design-rules.mdc** | `api/**`, `services/**` | API、接口、request、RESTful |
| **ui-ux-rules.mdc** | `**/*.wxml`, `**/*.wxss` | UI、UX、界面、交互、样式、设计 |

### 优化效果

✅ **减少 Token 消耗**：只加载相关规则，避免不必要的上下文  
✅ **提高响应速度**：更精准的规则匹配，减少处理时间  
✅ **增强准确性**：在正确的场景应用正确的规则  
✅ **改善用户体验**：更快的响应，更相关的建议  

### 使用建议

1. **开发时**：编辑特定类型文件会自动激活对应规则
2. **提问时**：使用相关关键词可以精准触发需要的规则
3. **多规则场景**：可能同时激活多个相关规则，这是正常且预期的行为

## 📁 项目结构说明

```
TinyPro/
├── rules/                               # 规则文件目录
│   ├── skyline-rules.mdc               # Skyline 特有规则
│   ├── typescript-rules.mdc            # TypeScript 特定规则
│   ├── miniprogram-rules.mdc           # 小程序架构规则
│   ├── performance-rules.mdc           # 性能优化规则
│   ├── devtools-rules.mdc              # 开发工具规则
│   ├── document-management-rules.mdc   # 文档管理规则（全局）
│   ├── code-review-rules.mdc           # 代码审查规则
│   ├── api-design-rules.mdc            # API 设计规则
│   ├── ui-ux-rules.mdc                 # UI/UX 规范
│   ├── OPTIMIZATION_GUIDE.md           # 规则优化指南
│   ├── RULES_EVALUATION.md             # 规则评估文档
│   └── README.md                       # 规则总览（本文件）
├── miniprogram/                    # 小程序源码目录
│   ├── app.json                   # 应用配置（启用 Skyline）
│   ├── app.ts                     # 应用入口
│   ├── components/                # 自定义组件
│   ├── pages/                     # 页面文件
│   ├── types/                     # 类型定义
│   └── utils/                     # 工具函数
├── typings/                       # 类型声明文件
├── tsconfig.json                  # TypeScript 配置
└── project.config.json            # 项目配置
```

## 🔧 项目技术栈

### 核心框架
- **微信小程序**：基于微信小程序平台
- **Skyline 渲染引擎**：使用 Skyline 渲染模式
- **glass-easel 组件框架**：组件开发框架
- **TypeScript**：类型安全的 JavaScript 超集

### 开发工具
- **VSCode**：推荐开发环境
- **Prettier**：代码格式化
- **ESLint**：代码质量检查
- **Jest**：单元测试框架

### 性能优化
- **虚拟滚动**：长列表性能优化
- **懒加载**：按需加载资源
- **代码分割**：减少包体积
- **内存管理**：防止内存泄漏

## 📖 使用指南

### 1. 开发前准备
- 阅读相关规则文件
- 配置开发环境
- 设置代码格式化工具

### 2. 开发过程中
- 遵循类型定义规范
- 使用组件开发标准
- 注意性能优化要求

### 3. 代码审查
- 检查类型安全性
- 验证性能指标
- 确保代码质量

### 4. 部署前检查
- 运行类型检查
- 执行单元测试
- 验证性能指标

## 🎯 核心原则

### 1. 类型安全
- 所有代码必须有明确的类型定义
- 避免使用 `any` 类型
- 使用类型守卫和类型断言

### 2. 性能优先
- 优化渲染性能
- 减少内存使用
- 提升用户体验

### 3. 代码质量
- 遵循编码规范
- 保持代码整洁
- 提供完整文档

### 4. 可维护性
- 模块化设计
- 清晰的架构
- 完善的测试

### 5. 文档最小化
- 禁止主动生成文档
- 代码注释优于文档
- 口头说明优于书面记录
- 只在明确要求时创建文档

## 📚 参考资源

### 官方文档
- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/)
- [Skyline 渲染引擎文档](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/skyline/)
- [TypeScript 官方文档](https://www.typescriptlang.org/)

### 最佳实践
- [小程序开发最佳实践](https://developers.weixin.qq.com/miniprogram/dev/framework/best-practice/)
- [TypeScript 最佳实践](https://typescript-eslint.io/rules/)
- [性能优化指南](https://developers.weixin.qq.com/miniprogram/dev/framework/performance/)

## 🔄 规则更新

规则文件会根据项目发展和最佳实践的变化进行更新。更新时请：

1. 更新相关规则文件
2. 更新本总览文件
3. 通知团队成员
4. 更新项目文档

---

**注意**：请确保在开发过程中严格遵循这些规则，以确保代码质量和项目可维护性。
