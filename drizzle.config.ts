import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';

// 加载环境变量
dotenv.config({ path: '.env.development' });

// 构建 PostgreSQL 连接字符串
function buildConnectionString(): string {
  // 优先使用 POSTGRES_URL 环境变量
  if (process.env.POSTGRES_URL) {
    return process.env.POSTGRES_URL;
  }

  // 否则从分散的环境变量构建
  const host = process.env.DATA_BASE_HOST || 'localhost';
  const port = process.env.DATA_BASE_PORT || '5432';
  const username = process.env.DATA_BASE_USER || 'postgres';
  const password = process.env.DATA_BASE_PASSWORD || '';
  const database = process.env.DATA_BASE_NAME || 'windfonts';

  return `postgresql://${username}:${password}@${host}:${port}/${database}`;
}

export default {
  schema: './src/lib/database/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: buildConnectionString(),
  },
  verbose: true,
  strict: true,
} satisfies Config;
