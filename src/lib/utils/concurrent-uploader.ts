import Logger from '@/lib/logger';

/**
 * 并发上传控制器
 * 用于控制文件上传的并发数量，避免同时上传过多文件导致性能问题
 */
export class ConcurrentUploader {
  private concurrency: number;
  private queue: Array<() => Promise<any>> = [];
  private running = 0;
  private results: Array<{ success: boolean; fileName?: string; error?: string }> = [];

  constructor(concurrency = 10) {
    this.concurrency = concurrency;
  }

  /**
   * 添加上传任务到队列
   * @param uploadTask 上传任务函数
   * @param fileName 文件名（用于日志记录）
   */
  async add(uploadTask: () => Promise<any>, fileName: string): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push(async () => {
        try {
          await uploadTask();
          this.results.push({ success: true, fileName });
          resolve();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          this.results.push({ success: false, fileName, error: errorMessage });
          Logger.error(`[字体服务-concurrent-uploader] 文件上传失败 - 文件: ${fileName}`, error);
          resolve(); // 不要 reject，让其他文件继续上传
        }
      });
      this.process();
    });
  }

  /**
   * 处理队列中的任务
   */
  private async process(): Promise<void> {
    if (this.running >= this.concurrency || this.queue.length === 0) {
      return;
    }

    this.running++;
    const task = this.queue.shift();
    if (task) {
      await task();
      this.running--;
      this.process(); // 处理下一个任务
    }
  }

  /**
   * 等待所有任务完成
   * @returns 所有任务的执行结果
   */
  async waitForCompletion(): Promise<Array<{
    success: boolean;
    fileName?: string;
    error?: string;
  }>> {
    while (this.running > 0 || this.queue.length > 0) {
      await new Promise(resolve => {
        setTimeout(resolve, 100);
      });
    }
    return this.results;
  }

  /**
   * 获取当前上传进度
   * @returns 包含总数、成功数、失败数的统计信息
   */
  getProgress(): { total: number; completed: number; failed: number } {
    const completed = this.results.filter(r => r.success).length;
    const failed = this.results.filter(r => !r.success).length;
    return {
      total: this.results.length,
      completed,
      failed,
    };
  }

  /**
   * 重置上传器状态
   */
  reset(): void {
    this.queue = [];
    this.running = 0;
    this.results = [];
  }
}
