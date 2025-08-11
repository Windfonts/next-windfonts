// 客户端日志工具
// 在浏览器环境中使用console，但提供统一的接口

// import { ENV_CONFIG } from './config';

// 客户端环境配置
const ENV_CONFIG = {
  isDevelopment: process.env.NODE_ENV === 'development',
};

class ClientLogger {
  private isDevelopment = ENV_CONFIG.isDevelopment;

  info(message: string, ...args: any[]) {
    if (this.isDevelopment) {
      console.info(`[INFO] ${message}`, ...args);
    }
  }

  warn(message: string, ...args: any[]) {
    if (this.isDevelopment) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  error(message: string, ...args: any[]) {
    console.error(`[ERROR] ${message}`, ...args);
  }

  debug(message: string, ...args: any[]) {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  }

  log(message: string, ...args: any[]) {
    if (this.isDevelopment) {
      console.log(`[LOG] ${message}`, ...args);
    }
  }
}

const clientLogger = new ClientLogger();
export default clientLogger;
