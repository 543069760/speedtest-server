# ============================================
# SpeedTest Pro - Full Stack Docker Image
# Frontend: React + Vite
# Backend: Node.js + Express
# Reverse Proxy: Nginx
# ============================================

# --- Stage 1: Build Frontend ---
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# 复制前端 package 文件
# 使用 install 替代 ci，以防缺少 package-lock.json
COPY package*.json ./
RUN npm install --legacy-peer-deps

# 复制前端源码并构建
COPY . .
RUN npm run build

# --- Stage 2: Build Backend ---
FROM node:20-alpine AS backend-builder

WORKDIR /app/server

# 复制后端 package 文件
# --omit=dev 是新版 npm 推荐的生产环境安装方式
COPY server/package*.json ./
RUN npm install --omit=dev

# 复制后端源码
COPY server/ ./

# --- Stage 3: Production ---
FROM node:20-alpine

# 安装 nginx 和 wget (用于健康检查)
RUN apk add --no-cache nginx wget

WORKDIR /app

# 从构建阶段复制前端静态文件到 Nginx 目录
COPY --from=frontend-builder /app/dist /usr/share/nginx/html

# 从构建阶段复制后端依赖和源码
COPY --from=backend-builder /app/server /app/server

# 复制 nginx 配置文件
# 请确保你的项目目录下有 nginx.conf 文件
COPY nginx.conf /etc/nginx/http.d/default.conf

# 创建启动脚本 (Entrypoint)
RUN cat > /docker-entrypoint.sh << 'EOF'
#!/bin/sh
set -e

# 设置默认端口
export PORT=${PORT:-80}
export SERVER_PORT=${SERVER_PORT:-3001}

echo "╔════════════════════════════════════════════════════════╗"
echo "║          SpeedTest Pro - Full Stack Server             ║"
echo "╠════════════════════════════════════════════════════════╣"
echo "║  Nginx Port:    $PORT                                  ║"
echo "║  Backend Port:  $SERVER_PORT                           ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# 1. 启动后端服务
cd /app/server
echo "[1/2] Starting backend server on port $SERVER_PORT..."
node index.js &
BACKEND_PID=$!

# 2. 等待后端就绪
echo "Waiting for backend to be ready..."
for i in $(seq 1 30); do
    if wget -qO- http://localhost:$SERVER_PORT/api/health > /dev/null 2>&1; then
        echo "Backend is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "Backend failed to start, exiting..."
        exit 1
    fi
    sleep 0.5
done

# 3. 动态更新 Nginx 配置中的端口
sed -i "s/listen 80/listen $PORT/g" /etc/nginx/http.d/default.conf
sed -i "s/proxy_pass http:\/\/localhost:3001/proxy_pass http:\/\/localhost:$SERVER_PORT/g" /etc/nginx/http.d/default.conf

# 4. 启动 Nginx
echo "[2/2] Starting Nginx on port $PORT..."
nginx -g "daemon off;" &
NGINX_PID=$!

echo ""
echo "✅ All services started successfully!"
echo ""

# 等待任一进程退出
wait -n

# 如果任一服务崩溃，则退出容器
echo "A service has exited unexpectedly"
exit 1
EOF

# 赋予执行权限
RUN chmod +x /docker-entrypoint.sh

# 暴露端口 (仅作声明)
EXPOSE 80 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:${SERVER_PORT:-3001}/api/health > /dev/null 2>&1 || exit 1

# 启动容器
ENTRYPOINT ["/docker-entrypoint.sh"]