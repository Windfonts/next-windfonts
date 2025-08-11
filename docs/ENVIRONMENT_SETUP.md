# 环境变量配置指南

本项目按照 [Next.js 官方文档](https://nextjs.org/docs/app/guides/environment-variables) 的最佳实践配置环境变量。

## 环境文件结构

```
.env                # 默认环境变量（所有环境共享）
.env.local          # 本地开发环境（优先级最高，不提交到版本控制）
.env.development    # 开发环境
.env.staging        # 预发布环境（可提交到版本控制）
.env.production     # 生产环境
```

## 环境变量加载优先级

根据 Next.js 文档，环境变量按以下优先级加载：

1. `.env.local` (优先级最高，本地开发)
2. `.env.staging` (staging 环境)
3. `.env.development` (开发环境)
4. `.env` (默认)

## 启动命令

### 开发环境
```bash
npm run dev          # 使用 .env.local 和 .env.development
```

### Staging 环境
```bash
npm run dev:staging  # 使用 .env.staging
npm run build:staging
npm run start:staging
```

### 生产环境
```bash
npm run build        # 生产构建
npm start           # 生产启动
```

## 环境变量说明

### 公共环境变量（浏览器可访问）
- `NEXT_PUBLIC_ENV`: 环境标识 (local/development/staging/production)
- `NEXT_PUBLIC_FONT_STATIC_URL`: 字体静态资源URL
- `NEXT_PUBLIC_APP_BASE_URL`: 应用基础URL

### 服务端环境变量
- `PREFIX`: API路由前缀
- `DATA_BASE_*`: 数据库配置
- `OSS_*`: 对象存储配置
- `DOWNLOAD_URL`: 下载服务URL

## 环境配置文件

项目使用统一的配置系统来管理环境变量：

```javascript
// 统一配置导入方式
import { ENV_CONFIG, DATABASE_CONFIG, OSS_CONFIG, APP_CONFIG } from '@/lib/config';

// 使用示例
console.log(ENV_CONFIG.isStaging);  // 判断是否为staging环境
console.log(DATABASE_CONFIG.host);  // 获取数据库主机
console.log(OSS_CONFIG.bucket);     // 获取OSS配置
console.log(APP_CONFIG.baseUrl);    // 获取应用配置
```

## 注意事项

1. **安全性**: 敏感信息（如数据库密码）不要放在 `NEXT_PUBLIC_` 前缀的变量中
2. **版本控制**: 
   - `.env.local` 不提交到版本控制
   - `.env.staging` 可以提交，用于团队共享staging配置
   - 生产环境变量通过部署平台配置
3. **构建时**: `NEXT_PUBLIC_` 变量在构建时被内联到代码中
4. **环境一致性**: 确保不同环境的变量名保持一致

## 故障排除

### 环境变量未生效
1. 检查变量名是否正确
2. 确认文件加载优先级
3. 重启开发服务器
4. 检查 `.env` 文件语法

### Staging 环境问题
1. 确保使用 `npm run dev:staging` 启动
2. 检查 `.env.staging` 文件是否存在
3. 验证 `NEXT_PUBLIC_ENV=staging` 是否设置

## 相关文档

- [Next.js Environment Variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Loading Environment Variables with @next/env](https://nextjs.org/docs/app/guides/environment-variables#loading-environment-variables-with-nextenv)