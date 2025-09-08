/*
 * Next WindFonts - 现代化字体管理和展示平台
 * Copyright (C) 2025 WindFonts Project
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { DATABASE_CONFIG } from '@/lib/config';
import * as schema from './schema';
import Logger from '../logger';

// 构建 PostgreSQL 连接字符串
function buildConnectionString(): string {
  // 优先使用 POSTGRES_URL 环境变量
  if (process.env.POSTGRES_URL) {
    return process.env.POSTGRES_URL;
  }

  // 否则从分散的环境变量构建
  const { host } = DATABASE_CONFIG;
  const { port } = DATABASE_CONFIG;
  const { user } = DATABASE_CONFIG;
  const { password } = DATABASE_CONFIG;
  const { name } = DATABASE_CONFIG;
  return `postgresql://${user}:${password}@${host}:${port}/${name}`;
}

const connectionString = buildConnectionString();

if (!connectionString) {
  throw new Error('Database connection string is not configured');
}

// 创建 PostgreSQL 客户端
export const client = postgres(connectionString, {
  max: 10, // 连接池最大连接数
  idle_timeout: 20, // 空闲超时时间（秒）
  connect_timeout: 10, // 连接超时时间（秒）
  onnotice: (notice) => {
    Logger.info('PostgreSQL Notice:', notice);
  },
  debug: (connection, query, parameters) => {
    if (process.env.NODE_ENV === 'development') {
      Logger.info('SQL Query:', query);
      if (parameters && parameters.length > 0) {
        Logger.info('Parameters:', parameters);
      }
    }
  },
});

// 创建 Drizzle 数据库实例
export const db = drizzle(client, {
  schema,
  logger: process.env.NODE_ENV === 'development',
});

// 数据库连接测试
export async function testConnection() {
  try {
    await client`SELECT 1`;
    Logger.info('Database connection established successfully');
    return true;
  } catch (error) {
    Logger.error('[数据库服务] 数据库连接失败', error);
    throw error;
  }
}

// 关闭数据库连接
export async function closeDatabase() {
  try {
    await client.end();
    Logger.info('Database connection closed');
  } catch (error) {
    Logger.error('[数据库服务] 关闭数据库连接错误', error);
    throw error;
  }
}

// 兼容性函数 - 保持与现有代码的兼容性
export async function getDatabaseInstance() {
  return db;
}

export function getDatabase() {
  return db;
}

// 导出 schema 以供其他模块使用
export * from './schema';
