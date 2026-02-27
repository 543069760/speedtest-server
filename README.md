# SpeedTest Server

<a name="english"></a>
## SpeedTest— English

A browser-based network speed test tool supporting Ping latency, download speed, and upload speed tests, with real-time charts and history.

---

### ✨ Features

- **Ping Test**: Measure network latency and jitter.
- **Download Test**: Multi-threaded streaming of random byte data.
- **Upload Test**: Multi-threaded upload with data discarded server-side.
- **History**: Persist test results locally via IndexedDB.
- **Real-time Charts**: Live speed curves powered by Recharts.
- **Dark / Light Theme**: Toggle via ThemeContext.
- **40+ UI Components**: Built on Radix UI + Tailwind CSS.

---

### 🛠️ Tech Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| **Frontend** | React | 19.2.0 |
| **Language** | TypeScript | 5.9.3 |
| **Build Tool** | Vite | 7.2.4 |
| **Styling** | Tailwind CSS | 3.4.19 |
| **UI Components** | Radix UI | Various |
| **Charts** | Recharts | 2.15.4 |
| **Animation** | Framer Motion | 12.34.3 |
| **Backend** | Node.js + Express | 20 / 4.x |
| **Reverse Proxy** | Nginx | Alpine |
| **Container** | Docker | Multi-stage |

---

### 🏗️ Architecture

```
Browser → Nginx(:PORT) → /api/* → Express(:SERVER_PORT)
                          /      → dist/ (React SPA)
```

The entire app runs in a **single Docker container** with two processes:
- **Nginx**: Serves static files and proxies API requests.
- **Node.js/Express**: Handles speed test API endpoints.

---

### 📁 Project Structure

```
speedtest-server/
├── index.html                 # HTML entry point
├── src/
│   ├── main.tsx              # React entry
│   ├── App.tsx               # Root component
│   ├── sections/             # Page sections
│   ├── hooks/                # Custom hooks
│   ├── contexts/             # ThemeContext
│   ├── types/                # TypeScript types
│   └── components/ui/        # 40+ UI components
├── server/
│   ├── index.js              # Express server
│   └── package.json          # Backend deps
├── Dockerfile                # Multi-stage build
├── docker-compose.yml        # Service orchestration
└── nginx.conf                # Reverse proxy config
```

---

### 🚀 Quick Start

#### Option 1: Docker (Recommended)

**Default port (8080):**
```bash
git clone <repo-url>
cd speedtest-server
docker compose up -d --build
```
Visit: `http://localhost:8080`

**Custom port (e.g., 3000):**
```bash
PORT=3000 docker compose up -d --build
```
Visit: `http://localhost:3000`

**Custom backend port:**
```bash
PORT=3000 SERVER_PORT=4000 docker compose up -d --build
```

#### Option 2: Local Development

```bash
# 1. Install frontend dependencies
npm install --legacy-peer-deps

# 2. Start frontend dev server (HMR)
npm run dev

# 3. In another terminal, start the backend
cd server
npm install
node index.js
```

---

### ⚙️ Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Host-facing port (Nginx inside container). |
| `SERVER_PORT` | `3001` | Express backend port (container-internal). |
| `NODE_ENV` | `production` | Runtime environment. |

> **Note:** `PORT` controls the host port mapping in `docker-compose.yml`. Inside the container, Nginx listens on this port and proxies `/api/*` to `SERVER_PORT`.

---

### 📜 Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `vite` | Start Vite dev server with HMR. |
| `build` | `tsc -b && vite build` | Type-check + production build. |
| `lint` | `eslint .` | Run ESLint. |
| `preview` | `vite preview` | Preview `dist/` locally. |

---

### 🔌 API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check. |
| `HEAD` | `/api/ping` | Ping latency test. |
| `GET` | `/api/download?bytes=N` | Download test (random data stream). |
| `PUT` | `/api/upload` | Upload test (data discarded). |

---

### 🐳 Docker Build Details

**Three-stage build:**
1.  **Stage 1 (frontend-builder):** `npm install` + `npm run build` → generates `dist/`.
2.  **Stage 2 (backend-builder):** `npm install --omit=dev` → production deps only.
3.  **Stage 3 (production):** Combines frontend static files + backend + Nginx.

**Container startup order:**
1.  Start `node index.js` in background.
2.  Poll `/api/health` until backend is ready (up to 30 × 0.5s).
3.  Patch `nginx.conf` with correct port values via `sed`.
4.  Start `nginx`.
5.  `wait -n` — exit container if either process dies.

---

### 🧩 UI Components

40+ reusable components based on Radix UI + Tailwind CSS.

**Example usage:**
```javascript
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
```

**Includes:** Accordion, Alert, Badge, Button, Card, Dialog, Drawer, Input, Progress, Select, Slider, Switch, Table, Tabs, Tooltip, and more.

---

### 📄 License
MIT

---

## SpeedTest — 中文

一个基于浏览器的网络测速工具，支持 Ping 延迟、下载速度和上传速度测试，并提供历史记录和实时图表。

---

### ✨ 功能特性

- **Ping 测试**：测量网络延迟与抖动（Jitter）。
- **下载测速**：多线程流式下载随机字节流。
- **上传测速**：多线程上传并丢弃数据。
- **历史记录**：通过 IndexedDB 在浏览器本地持久化测试结果。
- **实时图表**：使用 Recharts 展示实时速度曲线。
- **深色/浅色主题**：通过 ThemeContext 切换。
- **40+ UI 组件**：基于 Radix UI + Tailwind CSS 构建。

---

### 🛠️ 技术栈

| 层级 | 技术 | 版本 |
| :--- | :--- | :--- |
| **前端框架** | React | 19.2.0 |
| **语言** | TypeScript | 5.9.3 |
| **构建工具** | Vite | 7.2.4 |
| **样式** | Tailwind CSS | 3.4.19 |
| **UI 组件** | Radix UI | Various |
| **图表** | Recharts | 2.15.4 |
| **动画** | Framer Motion | 12.34.3 |
| **后端** | Node.js + Express | 20 / 4.x |
| **反向代理** | Nginx | Alpine |
| **容器** | Docker | Multi-stage |

---

### 🏗️ 系统架构

```
Browser → Nginx(:PORT) → /api/* → Express(:SERVER_PORT)
                          /      → dist/ (React SPA)
```

整个应用运行在单个 Docker 容器中，包含两个进程：

- **Nginx**：监听 `PORT`，提供静态文件并代理 API 请求。
- **Node.js/Express**：监听 `SERVER_PORT`，处理测速 API。

---

### 📁 项目结构

```
speedtest-server/
├── index.html                 # HTML 入口
├── src/
│   ├── main.tsx              # React 启动入口
│   ├── App.tsx               # 根组件
│   ├── sections/             # 页面区块
│   ├── hooks/                # 自定义 Hooks
│   ├── contexts/             # ThemeContext
│   ├── types/                # TypeScript 类型定义
│   └── components/ui/        # 40+ UI 组件库
├── server/
│   ├── index.js              # Express 服务器
│   └── package.json          # 后端依赖
├── Dockerfile                # 三阶段构建
├── docker-compose.yml        # 服务编排
└── nginx.conf                # 反向代理配置
```

---

### 🚀 快速开始

#### 方式一：Docker 部署（推荐）

**默认端口（8080）：**
```bash
git clone <repo-url>
cd speedtest-server
docker compose up -d --build
```
访问：`http://localhost:8080`

**自定义端口（例如 3000）：**
```bash
PORT=3000 docker compose up -d --build
```
访问：`http://localhost:3000`

**同时自定义后端端口：**
```bash
PORT=3000 SERVER_PORT=4000 docker compose up -d --build
```

#### 方式二：本地开发

```bash
# 1. 安装前端依赖
npm install --legacy-peer-deps

# 2. 启动前端开发服务器（HMR）
npm run dev

# 3. 另开终端，启动后端
cd server
npm install
node index.js
```

---

### ⚙️ 环境变量

| 变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PORT` | `8080` | 宿主机映射端口（容器内 Nginx 监听端口）。 |
| `SERVER_PORT` | `3001` | Express 后端端口（容器内部）。 |
| `NODE_ENV` | `production` | 运行环境。 |

> **说明：** `PORT` 控制 `docker-compose.yml` 中的宿主机端口映射。容器内部，Nginx 监听此端口，并将 `/api/*` 代理到 `SERVER_PORT`。

---

### 📜 可用脚本

| 脚本 | 命令 | 说明 |
| :--- | :--- | :--- |
| `dev` | `vite` | 启动 Vite 开发服务器（HMR）。 |
| `build` | `tsc -b && vite build` | 类型检查 + 生产构建。 |
| `lint` | `eslint .` | 运行 ESLint。 |
| `preview` | `vite preview` | 本地预览 `dist/`。 |

---

### 🔌 API 端点

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| `GET` | `/api/health` | 健康检查。 |
| `HEAD` | `/api/ping` | Ping 延迟测试。 |
| `GET` | `/api/download?bytes=N` | 下载测速（随机字节流）。 |
| `PUT` | `/api/upload` | 上传测速（丢弃数据）。 |

---

### 🐳 Docker 构建说明

**采用三阶段构建：**
1.  **Stage 1 (frontend-builder):** `npm install` + `npm run build` → 生成 `dist/`。
2.  **Stage 2 (backend-builder):** `npm install --omit=dev` → 仅安装生产依赖。
3.  **Stage 3 (production):** 合并前端静态文件 + 后端 + Nginx 到最终镜像。

**容器启动顺序：**
1.  启动 `node index.js`（后台）。
2.  轮询 `/api/health` 直到后端就绪（最多 30 × 0.5s）。
3.  通过 `sed` 动态更新 `nginx.conf` 中的端口。
4.  启动 `nginx`。
5.  `wait -n` — 任一进程退出则容器退出。

---

### 🧩 UI 组件

40+ 可复用组件，基于 Radix UI + Tailwind CSS。

**使用示例：**
```javascript
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
```

**包含：** Accordion, Alert, Badge, Button, Card, Dialog, Drawer, Input, Progress, Select, Slider, Switch, Table, Tabs, Tooltip 等。

---

### 📄 License
MIT