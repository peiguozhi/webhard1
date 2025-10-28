# 实时销售仪表盘 (Real-time Sales Dashboard)

一个功能完善的电商管理后台实时销售仪表盘，使用 React、Node.js/Express、WebSocket 和 MongoDB 构建。

## 技术栈

### 前端
- **Next.js 14** - React 框架
- **TypeScript** - 类型安全
- **Material-UI (MUI)** - UI 组件库
- **Recharts** - 图表库
- **React Toastify** - 通知系统
- **Socket.io-client** - WebSocket 客户端

### 后端
- **Node.js 18** - 运行环境
- **Express.js** - Web 框架
- **Socket.io** - WebSocket 服务器
- **MongoDB** - 数据库
- **Mongoose** - ODM 库

## 功能特性

✅ **实时数据推送** - 使用 WebSocket 实现新订单实时通知
✅ **实时销售额图表** - 过去 60 秒销售额折线图（每 5 秒更新一次）
✅ **今日销售概览** - 实时更新的总销售额和订单数卡片
✅ **最新订单列表** - 最多显示 10 条最新订单，实时更新
✅ **测试订单生成器** - 一键创建模拟订单用于测试
✅ **连接状态指示** - 实时显示 WebSocket 连接状态
✅ **响应式设计** - 适配各种屏幕尺寸
✅ **优雅的 UI** - 使用 Material-UI 打造现代化界面

## 系统架构

```
┌─────────────────────────┐     WebSocket     ┌─────────────────────────┐
│    React 客户端 (Next.js)  │◀────────────────▶│  Node.js/Express 服务器  │
└─────────────────────────┘                   └─────────────────────────┘
          ▲                                             ▲
          │  REST API                                    │  MongoDB
          │                                             │
          └─────────────────────────────────────────────┘
```

## 安装前准备

1. **Node.js 18+** - [下载地址](https://nodejs.org/)
2. **MongoDB 4.4+** - [下载地址](https://www.mongodb.com/)
3. **Git** - [下载地址](https://git-scm.com/)

## 安装步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd web hard
```

### 2. 安装所有依赖

```bash
npm run install:all
```

或者手动安装：

```bash
# 安装根目录依赖
npm install

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 3. 配置环境变量

创建 `.env` 文件（可选）：

```bash
# 后端端口
PORT=5000

# MongoDB 连接字符串
MONGODB_URI=mongodb://localhost:27017/ecommerce-dashboard

# 前端配置（client/.env.local）
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=ws://localhost:5000
```

## 运行项目

### 方式一：同时启动前后端（推荐）

在项目根目录执行：

```bash
npm run dev
```

这会同时启动：
- 后端服务器（端口 5000）
- 前端开发服务器（端口 3000）

### 方式二：分别启动

**启动后端：**
```bash
cd server
npm run dev
```

**启动前端（新开一个终端）：**
```bash
cd client
npm run dev
```

## 访问应用

打开浏览器访问：http://localhost:3000

系统会自动跳转到仪表盘页面：http://localhost:3000/dashboard

## 测试实时功能

### 1. 创建测试订单

在仪表盘页面右上角点击「创建测试订单」按钮，系统会：
- 在 MongoDB 中创建一个模拟订单
- 通过 WebSocket 推送实时通知
- 更新销售额图表和订单列表
- 显示 Toast 通知

### 2. 使用 API 创建订单

```bash
curl -X POST http://localhost:5000/api/mock-order
```

或者使用 POST 请求发送到 `/api/mock-order` 端点。

### 3. 手动创建订单

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"productId": "product-1", "quantity": 2, "price": 99.99},
      {"productId": "product-2", "quantity": 1, "price": 149.99}
    ],
    "totalAmount": 349.97,
    "status": "completed",
    "customer": {
      "name": "John Doe",
      "email": "john@example.com"
    }
  }'
```

## 项目结构

```
.
├── client/                 # 前端应用
│   ├── pages/             # Next.js 页面
│   │   ├── _app.tsx       # App 组件
│   │   ├── index.tsx      # 首页（重定向）
│   │   └── dashboard.tsx  # 仪表盘页面
│   ├── types/             # TypeScript 类型定义
│   ├── utils/             # 工具函数
│   ├── next.config.js     # Next.js 配置
│   ├── tsconfig.json      # TypeScript 配置
│   └── package.json       # 前端依赖
│
├── server/                # 后端应用
│   ├── models/            # Mongoose 模型
│   │   └── Order.js       # 订单模型
│   ├── index.js           # 主入口文件
│   └── package.json       # 后端依赖
│
└── package.json           # 根依赖管理
```

## API 端点

### 销售概览
```
GET /api/sales/summary
返回今日总销售额和订单数
```

### 最新订单
```
GET /api/orders/recent
返回最近 10 条已完成订单
```

### 创建订单
```
POST /api/orders
创建新订单（需要认证）
```

### 创建测试订单
```
POST /api/mock-order
创建模拟订单用于测试
```

## WebSocket 事件

### 客户端接收事件
```javascript
// 新订单事件
socket.on('newOrder', (order) => {
  /*
  order 结构：
  {
    id: string,          // 订单 ID
    totalAmount: number, // 订单金额
    itemsCount: number   // 商品数量
  }
  */
});
```

## 核心功能说明

### 1. 实时销售额图表
- 使用 Recharts 库实现折线图
- X 轴显示最近 12 个时间点（每 5 秒一个）
- Y 轴显示销售额
- 自动聚合 5 秒内的订单金额
- 仅保留最近 60 秒的数据

### 2. 实时通知系统
- 使用 React Toastify 实现
- 新订单到达时在右上角显示通知
- 显示订单金额
- 3 秒后自动消失

### 3. 销售概览卡片
- 显示今日总销售额
- 显示今日总订单数
- 每分钟自动刷新数据
- 实时更新（新订单到达时立即更新）

### 4. 最新订单列表
- 显示最近 10 条订单
- 新订单插入到列表顶部
- 显示订单 ID（后 8 位）、金额和时间
- 支持滚动查看历史订单

## 技术亮点

1. **WebSocket 实时通信** - 低延迟的数据推送
2. **响应式设计** - 适配桌面和移动设备
3. **类型安全** - 使用 TypeScript 减少错误
4. **模块化架构** - 前后端分离，易于维护
5. **优雅的 UI** - Material-UI 组件库
6. **错误处理** - 完善的错误处理机制
7. **代码质量** - 清晰的代码结构和注释

## MongoDB 集合

### orders 集合
```javascript
{
  _id: ObjectId,
  items: [
    {
      productId: String,
      quantity: Number,
      price: Number
    }
  ],
  totalAmount: Number,
  status: String,      // pending, completed, cancelled
  customer: {
    name: String,
    email: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## 开发说明

### 前端开发
```bash
cd client
npm run dev
```

访问：http://localhost:3000

### 后端开发
```bash
cd server
npm run dev
```

服务器运行在：http://localhost:5000

## 构建生产版本

### 构建前端
```bash
cd client
npm run build
npm start
```

### 构建后端
```bash
cd server
npm start
```

## 注意事项

1. **MongoDB 连接** - 确保 MongoDB 服务正在运行
2. **端口占用** - 确保 3000 和 5000 端口未被占用
3. **实时功能** - 确保浏览器支持 WebSocket
4. **测试环境** - 不要在生产环境中使用 `/api/mock-order` 端点

## License

MIT

## 作者

Ling