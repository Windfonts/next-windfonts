# Forgejo Actions 工作流配置

本项目使用 Forgejo Actions 进行 CI/CD 自动化，包含以下工作流：

## 工作流文件

### 1. CI 工作流 (`ci.yml`)
- **触发条件**: 推送到 `main`、`develop` 分支或创建 Pull Request
- **功能**:
  - 代码风格检查 (`yarn lint`)
  - TypeScript 类型检查 (`yarn typecheck`)
  - 应用构建 (`yarn build`)
  - 安全漏洞扫描 (`yarn audit`)

### 2. 部署工作流 (`deploy.yml`)
- **触发条件**: 推送到 `main` 分支、创建标签或手动触发
- **功能**:
  - 构建并推送 Docker 镜像
  - 部署到生产环境
  - 部署到测试环境（手动触发）
  - 部署结果通知

### 3. 数据库工作流 (`database.yml`)
- **触发条件**: 手动触发
- **功能**:
  - 数据库迁移
  - 数据库备份
  - 数据库回滚

## 必需的环境变量和密钥

### Repository Secrets
在 Forgejo 仓库设置中配置以下密钥：

#### Docker 相关
```
DOCKER_USERNAME=your_docker_username
DOCKER_PASSWORD=your_docker_password
```

#### 数据库相关
```
DATABASE_URL=postgresql://user:password@host:port/database
POSTGRES_HOST=your_postgres_host
POSTGRES_PORT=5432
POSTGRES_DB=your_database_name
POSTGRES_USER=your_postgres_user
POSTGRES_PASSWORD=your_postgres_password
```

#### 部署相关
```
DEPLOY_USER=your_deploy_user
DEPLOY_HOST=your_server_host
DEPLOY_SSH_KEY=your_private_ssh_key
```

#### 通知相关（可选）
```
WEBHOOK_URL=your_notification_webhook_url
```

### Environment Variables
在工作流中使用的环境变量：

```yaml
env:
  NODE_VERSION: '20'
  REGISTRY: docker.io
  IMAGE_NAME: windfonts
```

## 环境配置

### Production Environment
- 用于生产环境部署
- 需要配置所有必需的密钥
- 自动触发（推送到 main 分支）

### Staging Environment
- 用于测试环境部署
- 手动触发
- 可以使用测试数据库

### Development Environment
- 用于开发环境数据库操作
- 仅用于数据库工作流

## 使用指南

### 1. 首次设置
1. 在 Forgejo 仓库设置中添加所有必需的 Secrets
2. 确保 Docker Registry 访问权限正确
3. 配置服务器 SSH 访问权限

### 2. 日常开发
- 推送代码到 `develop` 分支会触发 CI 检查
- 创建 Pull Request 会自动运行 CI 流程
- 合并到 `main` 分支会触发部署流程

### 3. 数据库操作
- 在 Actions 页面手动触发数据库工作流
- 选择操作类型（migrate/backup/rollback）
- 选择目标环境

### 4. 手动部署
- 在 Actions 页面手动触发部署工作流
- 选择部署环境（production/staging）

## 注意事项

1. **安全性**: 确保所有敏感信息都通过 Secrets 配置，不要在代码中硬编码
2. **权限**: 确保 Forgejo Actions 有足够的权限访问 Docker Registry 和部署服务器
3. **备份**: 在执行数据库迁移前建议先创建备份
4. **监控**: 关注工作流执行结果，及时处理失败的任务

## 故障排除

### 常见问题
1. **Docker 推送失败**: 检查 Docker 凭证是否正确
2. **部署失败**: 检查 SSH 密钥和服务器访问权限
3. **数据库连接失败**: 检查数据库连接字符串和网络访问
4. **构建失败**: 检查依赖安装和环境变量配置

### 调试方法
1. 查看 Actions 执行日志
2. 检查环境变量和密钥配置
3. 在本地环境复现问题
4. 使用 `workflow_dispatch` 手动触发测试