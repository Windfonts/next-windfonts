# Docker 构建网络问题解决方案

## 问题描述

Docker 构建过程中无法拉取依赖包，常见错误包括：
- `npm ERR! network request failed`
- `yarn error An unexpected error occurred`
- `timeout` 或连接超时
- DNS 解析失败

## 解决方案

### 方案一：使用国内镜像源（推荐）

#### 1. 修改 Dockerfile 使用国内镜像

```dockerfile
FROM node:20-alpine AS base

# 设置国内镜像源
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories
RUN apk update

# 设置 npm 国内镜像
RUN npm config set registry https://registry.npmmirror.com
RUN npm config set disturl https://npmmirror.com/dist
RUN npm config set electron_mirror https://npmmirror.com/mirrors/electron/
RUN npm config set sass_binary_site https://npmmirror.com/mirrors/node-sass/
RUN npm config set phantomjs_cdnurl https://npmmirror.com/mirrors/phantomjs/

# 或者设置 yarn 国内镜像
RUN yarn config set registry https://registry.npmmirror.com
```

#### 2. 创建 .npmrc 文件

在项目根目录创建 `.npmrc` 文件：

```
registry=https://registry.npmmirror.com
disturl=https://npmmirror.com/dist
electron_mirror=https://npmmirror.com/mirrors/electron/
sass_binary_site=https://npmmirror.com/mirrors/node-sass/
phantomjs_cdnurl=https://npmmirror.com/mirrors/phantomjs/
```

#### 3. 创建 .yarnrc 文件

```
registry "https://registry.npmmirror.com"
disturl "https://npmmirror.com/dist"
electron_mirror "https://npmmirror.com/mirrors/electron/"
sass_binary_site "https://npmmirror.com/mirrors/node-sass/"
phantomjs_cdnurl "https://npmmirror.com/mirrors/phantomjs/"
```

### 方案二：Docker 网络配置

#### 1. 配置 Docker 代理

创建或编辑 `~/.docker/config.json`：

```json
{
  "proxies": {
    "default": {
      "httpProxy": "http://127.0.0.1:7890",
      "httpsProxy": "http://127.0.0.1:7890",
      "noProxy": "localhost,127.0.0.1"
    }
  }
}
```

#### 2. 构建时传递代理参数

```bash
docker build \
  --build-arg HTTP_PROXY=http://127.0.0.1:7890 \
  --build-arg HTTPS_PROXY=http://127.0.0.1:7890 \
  --build-arg NO_PROXY=localhost,127.0.0.1 \
  -t your-app .
```

#### 3. 在 Dockerfile 中使用代理

```dockerfile
# 接收构建参数
ARG HTTP_PROXY
ARG HTTPS_PROXY
ARG NO_PROXY

# 设置环境变量
ENV HTTP_PROXY=$HTTP_PROXY
ENV HTTPS_PROXY=$HTTPS_PROXY
ENV NO_PROXY=$NO_PROXY

# 安装依赖
RUN npm install

# 清除代理环境变量（可选）
ENV HTTP_PROXY=
ENV HTTPS_PROXY=
ENV NO_PROXY=
```

### 方案三：使用多阶段构建优化

#### 1. 分离依赖安装和应用构建

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app

# 设置镜像源
RUN npm config set registry https://registry.npmmirror.com

# 只复制依赖文件
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./

# 安装依赖
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then yarn global add pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# 运行阶段
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

### 方案四：本地构建方案（当前使用）

基于你当前的 Dockerfile，这是最稳定的方案：

#### 1. 本地安装依赖和构建

```bash
# 使用国内镜像安装依赖
npm config set registry https://registry.npmmirror.com
npm install

# 构建项目
npm run build
```

#### 2. Docker 只负责部署

你当前的 Dockerfile 已经采用这种方案，直接复制构建好的文件。

### 方案五：使用 Docker Buildx 和缓存

#### 1. 启用 BuildKit

```bash
export DOCKER_BUILDKIT=1
```

#### 2. 使用缓存挂载

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app

RUN npm config set registry https://registry.npmmirror.com

COPY package.json yarn.lock* ./

# 使用缓存挂载
RUN --mount=type=cache,target=/root/.npm \
    npm ci --only=production
```

### 方案六：网络诊断和调试

#### 1. 测试网络连接

```bash
# 在容器内测试网络
docker run --rm -it node:20-alpine sh

# 测试 DNS
nslookup registry.npmjs.org

# 测试连接
wget -O- https://registry.npmjs.org

# 测试国内镜像
wget -O- https://registry.npmmirror.com
```

#### 2. 查看详细错误信息

```bash
# 构建时显示详细日志
docker build --progress=plain --no-cache -t your-app .

# npm 详细日志
RUN npm install --verbose

# yarn 详细日志
RUN yarn install --verbose
```

### 方案七：离线安装

#### 1. 创建离线包

```bash
# 下载所有依赖到本地
npm pack
npm bundle

# 或使用 yarn
yarn pack
```

#### 2. 在 Dockerfile 中使用离线包

```dockerfile
COPY node_modules ./node_modules
COPY package.json ./
# 跳过 npm install
```

## 推荐解决流程

### 第一步：尝试国内镜像源
1. 创建 `.npmrc` 文件设置国内镜像
2. 重新构建 Docker 镜像

### 第二步：如果仍然失败，使用代理
1. 配置 Docker 代理
2. 使用构建参数传递代理设置

### 第三步：最后方案 - 本地构建
1. 在本地安装依赖和构建
2. Docker 只负责部署（你当前的方案）

## 常用镜像源列表

### npm 镜像源
- 淘宝镜像：`https://registry.npmmirror.com`
- 腾讯镜像：`https://mirrors.cloud.tencent.com/npm/`
- 华为镜像：`https://mirrors.huaweicloud.com/repository/npm/`
- 中科大镜像：`https://npmreg.proxy.ustclug.org/`

### yarn 镜像源
```bash
yarn config set registry https://registry.npmmirror.com
```

### pnpm 镜像源
```bash
pnpm config set registry https://registry.npmmirror.com
```

## 验证方案

### 测试镜像源速度
```bash
# 测试 npm 镜像
npm config get registry
npm ping

# 测试下载速度
time npm install lodash
```

### 测试 Docker 构建
```bash
# 清除缓存重新构建
docker system prune -a
docker build --no-cache -t test-app .
```

## 总结

1. **优先使用国内镜像源** - 最简单有效的解决方案
2. **配置 Docker 代理** - 适用于有稳定代理的环境
3. **本地构建方案** - 最稳定但需要本地环境配置
4. **多阶段构建** - 优化构建过程和镜像大小
5. **离线安装** - 适用于完全无网络环境

根据你的具体情况选择合适的方案，通常国内镜像源就能解决大部分问题。