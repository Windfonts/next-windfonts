import winston from 'winston';
import { ENV_CONFIG } from './config';

// 定义日志级别和颜色
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// 告诉 winston 使用我们定义的颜色
winston.addColors(colors);

// 定义日志格式
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// 定义传输方式
const transports = [
  // 控制台输出
  new winston.transports.Console(),
  // 错误日志文件
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
  }),
  // 所有日志文件
  new winston.transports.File({ filename: 'logs/all.log' }),
];

// 创建 logger 实例
const Logger = winston.createLogger({
  level: ENV_CONFIG.isDevelopment ? 'debug' : 'warn',
  levels,
  format,
  transports,
});

export default Logger;
