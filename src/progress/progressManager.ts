import { AnimationManager } from '../animation/animationManager';

/**
 * ProgressManager - Quản lý simulated progress bar với humorous messages
 */
export class ProgressManager {
  private _animationManager: AnimationManager;
  private _interval: NodeJS.Timeout | undefined;
  private _progress: number = 0;
  private _messageIndex: number = 0;
  private _isActive: boolean = false;

  private readonly _defaultMessages = [
    'Naming variables... 🤔',
    'Arguing with TypeScript... 💢',
    'Consulting Stack Overflow... 📚',
    'Reticulating splines... 🌀',
    'Compiling emotions... 💖',
    'Debugging the debugger... 🐛',
    'Negotiating with the compiler... 🤝',
    'Generating spaghetti code... 🍝',
    'Counting semicolons... ;',
    'Optimizing vibes... ✨',
    'Refactoring reality... 🔧',
    'Downloading more RAM... 💾',
    'Teaching AI to code... 🤖',
    'Solving P = NP... 🧮',
    'Aligning divs to center... 😱',
    'Converting coffee to code... ☕',
    'Deploying to production... 🚀',
    'Googling the error... 🔍',
    'Blaming the intern... 👤',
    'Asking ChatGPT for help... 🆘',
  ];

  constructor(animationManager: AnimationManager) {
    this._animationManager = animationManager;
  }

  /**
   * Bắt đầu simulated progress
   */
  start(customMessages?: string[]): void {
    if (this._isActive) return;
    this._isActive = true;
    this._progress = 0;
    this._messageIndex = Math.floor(Math.random() * this._defaultMessages.length);

    const messages = customMessages || this._defaultMessages;

    this._interval = setInterval(() => {
      // Simulated progress - chậm dần khi gần 90%
      const remaining = 90 - this._progress;
      this._progress += remaining * 0.03 + Math.random() * 2;
      this._progress = Math.min(this._progress, 90);

      // Đổi message ngẫu nhiên
      if (Math.random() < 0.15) {
        this._messageIndex = (this._messageIndex + 1) % messages.length;
      }

      this._animationManager.showProgress(
        messages[this._messageIndex],
        this._progress
      );
    }, 600);
  }

  /**
   * Hoàn thành progress (fill to 100%)
   */
  complete(): void {
    this.stop();
    this._animationManager.showProgress('Done! 🎉', 100);
  }

  /**
   * Dừng progress
   */
  stop(): void {
    this._isActive = false;
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = undefined;
    }
  }

  dispose(): void {
    this.stop();
  }
}
