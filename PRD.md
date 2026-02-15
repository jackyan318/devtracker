# IndieDevTracker - 产品需求文档 (PRD)

> **文档版本**: v1.0
> **创建日期**: 2026-02-14
> **状态**: MVP 阶段锁定

---

## 一、产品概述

### 1.1 产品愿景
**IndieDevTracker** 是一款专为独立开发者(Solo Founder)设计的项目进度追踪工具，融合 Notion 的灵活性与 Trello 的看板管理，并集成 "Build in Public" 模板和 AI 智能建议功能。

### 1.2 目标用户
- 独立开发者 / Indie Hackers
- Side Project 创业者
- 个人产品构建者

### 1.3 核心价值主张
| 维度 | 价值 |
|------|------|
| **效率** | 一站式管理多个项目进度 |
| **透明** | 内置 Build in Public 模板，轻松分享进度 |
| **智能** | AI 驱动的任务建议和进度分析 |
| **简洁** | 专为单人设计，无团队协作的复杂性 |

### 1.4 商业模式
- **定价**: $5/月 订阅制
- **目标市场**: Indie Hacker 社区
- **推广渠道**: X(Twitter) 社区互动

---

## 二、产品路线图

### Phase 1: MVP (2-3周)
- [x] 用户认证 (邮箱注册/登录)
- [x] 项目 CRUD 操作
- [x] 看板视图 (Kanban Board)
- [x] 任务卡片管理
- [x] 基础 Build in Public 模板

### Phase 2: 增强版 (4-6周)
- [ ] AI 任务建议功能
- [ ] 进度数据分析仪表盘
- [ ] 导出分享功能 (图片/PDF)
- [ ] X(Twitter) 一键分享

### Phase 3: 成长版 (2-3个月)
- [ ] 公开项目页面
- [ ] 社区展示墙
- [ ] 订阅支付集成 (Stripe)
- [ ] 多语言支持

---

## 三、MVP 功能需求

### 3.1 用户模块
| 功能 | 优先级 | 描述 |
|------|--------|------|
| 注册/登录 | P0 | 邮箱 + 密码认证 |
| 个人设置 | P1 | 用户名、头像、时区 |

### 3.2 项目模块
| 功能 | 优先级 | 描述 |
|------|--------|------|
| 创建项目 | P0 | 项目名称、描述、图标、颜色 |
| 编辑项目 | P0 | 修改项目信息 |
| 归档/删除 | P1 | 软删除，支持恢复 |
| 项目列表 | P0 | 侧边栏项目导航 |

### 3.3 看板模块
| 功能 | 优先级 | 描述 |
|------|--------|------|
| 默认列 | P0 | Todo / In Progress / Done |
| 自定义列 | P1 | 添加/删除/重命名列 |
| 拖拽排序 | P0 | 任务卡片拖拽移动 |
| 任务卡片 | P0 | 标题、描述、标签、截止日期 |

### 3.4 Build in Public 模板
| 功能 | 优先级 | 描述 |
|------|--------|------|
| 周报模板 | P0 | 本周完成 / 下周计划 / 遇到的挑战 |
| 里程碑模板 | P1 | 产品发布节点记录 |
| 进度快照 | P1 | 一键生成进度图片 |

---

## 四、架构设计蓝图

### 4.1 系统架构图

```mermaid
flowchart TB
    subgraph Client["客户端 (Browser)"]
        UI[Next.js Pages]
        State[Zustand State]
        Components[React Components]
    end

    subgraph Server["服务端 (Next.js API)"]
        API[API Routes]
        Auth[NextAuth.js]
        ServerAction[Server Actions]
    end

    subgraph Database["数据层"]
        PG[(PostgreSQL)]
        Redis[(Redis Cache)]
    end

    subgraph External["外部服务"]
        AI[AI API / OpenAI]
        Storage[Object Storage]
    end

    UI --> API
    UI --> ServerAction
    State --> Components
    API --> PG
    ServerAction --> PG
    Auth --> PG
    API --> Redis
    API --> AI
    API --> Storage
```

### 4.2 数据模型 (ER图)

```mermaid
erDiagram
    USER ||--o{ PROJECT : owns
    PROJECT ||--o{ COLUMN : contains
    COLUMN ||--o{ TASK : contains
    TASK ||--o{ SUBTASK : has
    TASK ||--o{ TAG : "tagged with"
    PROJECT ||--o{ MILESTONE : has

    USER {
        string id PK
        string email UK
        string password_hash
        string name
        string avatar_url
        timestamp created_at
        timestamp updated_at
    }

    PROJECT {
        string id PK
        string user_id FK
        string name
        string description
        string icon
        string color
        boolean is_archived
        timestamp created_at
        timestamp updated_at
    }

    COLUMN {
        string id PK
        string project_id FK
        string name
        int order
        string color
    }

    TASK {
        string id PK
        string column_id FK
        string title
        text description
        date due_date
        int order
        timestamp created_at
        timestamp updated_at
    }

    SUBTASK {
        string id PK
        string task_id FK
        string title
        boolean is_completed
    }

    TAG {
        string id PK
        string task_id FK
        string name
        string color
    }

    MILESTONE {
        string id PK
        string project_id FK
        string title
        date target_date
        boolean is_completed
    }
```

### 4.3 核心业务流程

#### 4.3.1 用户认证流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as Client
    participant S as Server
    participant DB as Database

    U->>C: 点击注册/登录
    C->>S: POST /api/auth/register
    S->>S: 验证输入 & 加密密码
    S->>DB: 创建用户记录
    DB-->>S: 返回用户ID
    S->>S: 生成 JWT Token
    S-->>C: Set-Cookie + 用户信息
    C-->>U: 跳转到 Dashboard
```

#### 4.3.2 项目看板操作流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as Client
    participant S as Server
    participant DB as PostgreSQL
    participant R as Redis

    U->>C: 打开项目看板
    C->>S: GET /api/projects/{id}/board
    S->>R: 检查缓存
    alt 缓存命中
        R-->>S: 返回缓存数据
    else 缓存未命中
        S->>DB: 查询项目、列、任务
        DB-->>S: 返回完整数据
        S->>R: 写入缓存 (5min TTL)
    end
    S-->>C: 返回看板数据
    C-->>U: 渲染看板界面

    Note over U,DB: 任务拖拽操作
    U->>C: 拖拽任务到新列
    C->>C: 乐观更新 UI
    C->>S: PATCH /api/tasks/{id}
    S->>DB: 更新 task.column_id
    S->>R: 使该看板缓存失效
    S-->>C: 返回成功
```

#### 4.3.3 AI 任务建议流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as Client
    participant S as Server
    participant AI as OpenAI API

    U->>C: 点击 "AI 建议"
    C->>S: POST /api/ai/suggest
    S->>S: 收集项目上下文
    S->>AI: 发送 Prompt + 上下文
    AI-->>S: 返回建议列表
    S->>S: 解析 & 格式化建议
    S-->>C: 返回 JSON 建议数据
    C-->>U: 显示建议卡片
```

### 4.4 前端组件架构

```mermaid
flowchart LR
    subgraph Pages["页面 (Pages)"]
        Home["/"]
        Dashboard["/dashboard"]
        Project["/project/[id]"]
        Settings["/settings"]
    end

    subgraph Layout["布局组件"]
        Sidebar[Sidebar]
        Header[Header]
        MainContent[MainContent]
    end

    subgraph Features["功能组件"]
        ProjectList[ProjectList]
        KanbanBoard[KanbanBoard]
        TaskCard[TaskCard]
        Column[Column]
        BIPWidget[BuildInPublicWidget]
    end

    subgraph UI["基础 UI"]
        Button[Button]
        Modal[Modal]
        Input[Input]
        Dropdown[Dropdown]
    end

    Dashboard --> Sidebar
    Dashboard --> Header
    Dashboard --> MainContent
    MainContent --> ProjectList
    Project --> KanbanBoard
    KanbanBoard --> Column
    Column --> TaskCard
    Project --> BIPWidget
```

---

## 五、组件交互说明

### 5.1 新增模块

| 模块名称 | 文件路径 | 职责 |
|----------|----------|------|
| Auth Module | `src/modules/auth/` | 用户认证、会话管理 |
| Project Module | `src/modules/project/` | 项目 CRUD、列表展示 |
| Kanban Module | `src/modules/kanban/` | 看板渲染、拖拽交互 |
| Task Module | `src/modules/task/` | 任务 CRUD、子任务 |
| BIP Module | `src/modules/bip/` | Build in Public 模板生成 |

### 5.2 模块依赖关系

```mermaid
flowchart TD
    Auth[Auth Module]
    Project[Project Module]
    Kanban[Kanban Module]
    Task[Task Module]
    BIP[BIP Module]
    DB[(Database)]
    Cache[(Redis)]

    Auth --> DB
    Project --> Auth
    Project --> DB
    Project --> Cache
    Kanban --> Project
    Kanban --> Task
    Task --> DB
    Task --> Cache
    BIP --> Project
    BIP --> Task
```

### 5.3 API 端点设计

| 方法 | 端点 | 描述 | 模块 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | Auth |
| POST | `/api/auth/login` | 用户登录 | Auth |
| GET | `/api/auth/me` | 获取当前用户 | Auth |
| GET | `/api/projects` | 获取项目列表 | Project |
| POST | `/api/projects` | 创建项目 | Project |
| GET | `/api/projects/:id` | 获取项目详情 | Project |
| PUT | `/api/projects/:id` | 更新项目 | Project |
| DELETE | `/api/projects/:id` | 删除项目 | Project |
| GET | `/api/projects/:id/board` | 获取看板数据 | Kanban |
| PATCH | `/api/tasks/:id` | 更新任务 | Task |
| POST | `/api/tasks` | 创建任务 | Task |
| DELETE | `/api/tasks/:id` | 删除任务 | Task |
| POST | `/api/ai/suggest` | AI 任务建议 | AI |

---

## 六、技术选型与风险

### 6.1 技术栈清单

| 层级 | 技术 | 版本 | 选型理由 |
|------|------|------|----------|
| **框架** | Next.js | 14.x | App Router、Server Components、API Routes 一体化 |
| **语言** | TypeScript | 5.x | 类型安全，提升开发效率 |
| **样式** | Tailwind CSS | 3.x | 快速原型开发，原子化 CSS |
| **状态管理** | Zustand | 4.x | 轻量级，无 boilerplate |
| **拖拽** | @dnd-kit/core | 6.x | 现代化拖拽库，支持触摸 |
| **表单** | React Hook Form | 7.x | 高性能表单处理 |
| **验证** | Zod | 3.x | 运行时类型验证 |
| **数据库** | PostgreSQL | 15.x | 可靠的关系型数据库 |
| **ORM** | Prisma | 5.x | 类型安全的数据库操作 |
| **缓存** | Redis | 7.x | 会话缓存、数据缓存 |
| **认证** | NextAuth.js | 5.x | Next.js 原生认证方案 |
| **部署** | Vercel | - | Next.js 原生部署平台 |

### 6.2 潜在技术风险

| 风险 | 等级 | 影响 | 缓解措施 |
|------|------|------|----------|
| **拖拽性能** | 中 | 大量任务时卡顿 | 虚拟列表 + 节流更新 |
| **AI API 成本** | 中 | 用户量大时成本高 | 缓存建议 + 请求限制 |
| **并发更新冲突** | 低 | 多设备同时操作 | 乐观锁 + 版本控制 |
| **数据库迁移** | 低 | Prisma migration 失败 | 备份策略 + 分步迁移 |
| **Vercel 冷启动** | 低 | Serverless 延迟 | 保持活跃 + 边缘函数 |

### 6.3 技术债务预防

1. **代码规范**: ESLint + Prettier 统一配置
2. **测试覆盖**: Vitest 单元测试 + Playwright E2E
3. **文档先行**: API 文档使用 OpenAPI 规范
4. **类型共享**: 前后端共享 TypeScript 类型定义

---

## 七、MVP 原型设计

### 7.1 核心页面布局

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: Logo | 搜索框 | 用户头像 ▼                          │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                   │
│  SIDEBAR │              MAIN CONTENT                        │
│          │    ┌─────────────────────────────────────────┐   │
│  📁 项目  │    │  项目名称        + 新建任务  AI建议    │   │
│  ├─ 项目A │    ├─────────────────────────────────────────┤   │
│  ├─ 项目B │    │                                          │   │
│  └─ 项目C │    │  ┌────────┐ ┌────────┐ ┌────────┐       │   │
│          │    │  │  TODO  │ │进行中  │ │  完成  │       │   │
│  + 新建   │    │  ├────────┤ ├────────┤ ├────────┤       │   │
│          │    │  │ 任务1  │ │ 任务3  │ │ 任务5  │       │   │
│          │    │  │ 任务2  │ │ 任务4  │ │        │       │   │
│          │    │  │        │ │        │ │        │       │   │
│          │    │  └────────┘ └────────┘ └────────┘       │   │
│          │    │                                          │   │
│          │    └─────────────────────────────────────────┘   │
│          │                                                   │
├──────────┴──────────────────────────────────────────────────┤
│  BUILD IN PUBLIC: [生成周报] [分享到 X] [复制进度图]         │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 任务卡片设计

```
┌─────────────────────────────────┐
│ 🎨 设计登录页面           [···] │
├─────────────────────────────────┤
│ 完成用户认证流程的 UI 设计       │
│                                 │
│ 🏷️ Design  📅 2/15              │
│ □ 子任务1  □ 子任务2             │
└─────────────────────────────────┘
```

### 7.3 Build in Public 周报模板

```markdown
## Week X Progress Update

### ✅ This Week
- [Task 1]
- [Task 2]

### 🎯 Next Week
- [Planned Task 1]
- [Planned Task 2]

### 🧗 Challenges
- [Challenge description]

### 📊 Stats
- Tasks Completed: X
- Days Streak: X

#indiehacker #buildinpublic
```

---

## 八、验收标准

### 8.1 功能验收
- [ ] 用户可以注册并登录
- [ ] 用户可以创建至少 1 个项目
- [ ] 看板支持 3 个默认列
- [ ] 任务可以在列之间拖拽
- [ ] 任务支持标题、描述、标签
- [ ] Build in Public 可以生成周报文本

### 8.2 性能验收
- [ ] 页面首次加载 < 3s
- [ ] 看板拖拽延迟 < 100ms
- [ ] API 响应时间 < 500ms (P95)

### 8.3 质量验收
- [ ] 无 P0/P1 级别 Bug
- [ ] Lighthouse 分数 > 80
- [ ] 移动端基本可用

---

## 九、里程碑计划

| 阶段 | 交付物 | 目标日期 |
|------|--------|----------|
| Week 1 | 项目初始化 + 用户认证 + 项目 CRUD | 2026-02-21 |
| Week 2 | 看板功能 + 任务管理 + 拖拽 | 2026-02-28 |
| Week 3 | BIP 模板 + UI 优化 + 测试 | 2026-03-07 |

---

## 十、附录

### 10.1 参考产品
- Notion (灵活性参考)
- Trello (看板交互参考)
- Linear (设计风格参考)
- IndieHackers.com (社区参考)

### 10.2 相关资源
- Next.js 文档: https://nextjs.org/docs
- Prisma 文档: https://www.prisma.io/docs
- dnd-kit 文档: https://docs.dndkit.com

---

> **文档维护者**: Claude Code
> **最后更新**: 2026-02-14
