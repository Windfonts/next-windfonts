// 统一配置文件
// 使用原生 process.env 方式管理环境变量

export * from './constants';

// 数据库配置
export const DATABASE_CONFIG = {
  dialect: process.env.DATA_BASE_DIALECT,
  host: process.env.DATA_BASE_HOST,
  port: process.env.DATA_BASE_PORT,
  user: process.env.DATA_BASE_USER,
  password: process.env.DATA_BASE_PASSWORD,
  name: process.env.DATA_BASE_NAME,
};

// OSS配置
export const OSS_CONFIG = {
  fontPrefix: process.env.OSS_FONT_PREFIX,
  cssFilename: process.env.OSS_CSS_FILENAME,
  reportFilename: process.env.OSS_REPORT_FILENAME,
  folder: process.env.OSS_FOLDER,
  subFolderWeb: process.env.OSS_SUB_FOLDER_WEB,
  subFolderTtf: process.env.OSS_SUB_FOLDER_TTF,
  chunkSize: process.env.OSS_CHUNK_SIZE,
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  bucket: process.env.OSS_BUCKET,
  region: process.env.OSS_REGION,
  endpoint: process.env.OSS_ENDPOINT,
};

// 应用配置
export const APP_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_APP_BASE_URL,
  fontStaticUrl: process.env.NEXT_PUBLIC_FONT_STATIC_URL,
  downloadUrl: process.env.DOWNLOAD_URL,
};

// 环境信息
export const ENV_CONFIG = {
  nodeEnv: process.env.NODE_ENV || 'development',
  publicNodeEnv: process.env.NEXT_PUBLIC_NODE_ENV || process.env.NODE_ENV || 'development',
  publicEnv: process.env.NEXT_PUBLIC_ENV || 'development',
  isProduction: process.env.NEXT_PUBLIC_NODE_ENV === 'production',
  isDevelopment: process.env.NEXT_PUBLIC_NODE_ENV === 'development',
  analyze: process.env.NEXT_PUBLIC_ANALYZE === 'true',
};

// 完整的配置对象
export const config = {
  database: DATABASE_CONFIG,
  oss: OSS_CONFIG,
  app: APP_CONFIG,
  env: ENV_CONFIG,
};
