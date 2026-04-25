import * as vscode from 'vscode';
import { AIDataPoint, AIState } from '../ai-state/aiStateTypes';

/**
 * MetricsCollector - Thu thập và phân tích metrics AI performance
 */
export class MetricsCollector implements vscode.Disposable {
  private _dataPoints: AIDataPoint[] = [];
  private _context: vscode.ExtensionContext;
  private static readonly MAX_HISTORY = 100;
  private static readonly STORAGE_KEY = 'funIdleAnimation.metrics';

  constructor(context: vscode.ExtensionContext) {
    this._context = context;
    this._loadHistory();
  }

  /**
   * Ghi nhận một data point
   */
  record(responseTime: number, state: AIState, tokensUsed?: number): void {
    const point: AIDataPoint = {
      timestamp: Date.now(),
      responseTime,
      tokensUsed,
      state,
    };

    this._dataPoints.push(point);

    // Giới hạn lịch sử
    if (this._dataPoints.length > MetricsCollector.MAX_HISTORY) {
      this._dataPoints = this._dataPoints.slice(-MetricsCollector.MAX_HISTORY);
    }

    this._saveHistory();
  }

  /**
   * Lấy tóm tắt metrics cho lần hoàn thành gần nhất
   */
  getLatestSummary(): {
    responseTime: number;
    tokensUsed?: number;
    comparison: number;
    averageTime: number;
  } | null {
    if (this._dataPoints.length === 0) {
      return null;
    }

    const latest = this._dataPoints[this._dataPoints.length - 1];
    const averageTime = this._getAverageResponseTime();
    const comparison = averageTime > 0
      ? ((latest.responseTime - averageTime) / averageTime) * 100
      : 0;

    return {
      responseTime: latest.responseTime,
      tokensUsed: latest.tokensUsed,
      comparison,
      averageTime,
    };
  }

  /**
   * Tính trung bình response time
   */
  private _getAverageResponseTime(): number {
    if (this._dataPoints.length <= 1) return 0;

    const points = this._dataPoints.slice(0, -1); // Exclude latest
    const sum = points.reduce((acc, p) => acc + p.responseTime, 0);
    return sum / points.length;
  }

  /**
   * Tải lịch sử từ storage
   */
  private _loadHistory(): void {
    const stored = this._context.globalState.get<AIDataPoint[]>(
      MetricsCollector.STORAGE_KEY
    );
    if (stored && Array.isArray(stored)) {
      this._dataPoints = stored;
    }
  }

  /**
   * Lưu lịch sử
   */
  private _saveHistory(): void {
    this._context.globalState.update(
      MetricsCollector.STORAGE_KEY,
      this._dataPoints
    );
  }

  /**
   * Xóa lịch sử
   */
  clearHistory(): void {
    this._dataPoints = [];
    this._saveHistory();
  }

  dispose(): void {
    this._saveHistory();
  }
}
