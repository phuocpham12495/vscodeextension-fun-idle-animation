/**
 * SoundManager - Quản lý âm thanh placeholder
 * 
 * Giao tiếp với webview để phát âm thanh thông qua Web Audio API.
 * Sử dụng synthesized tones thay vì file âm thanh thực.
 */
export class SoundManager {
  private _enabled: boolean = false;
  private _volume: number = 0.5;

  constructor() {}

  /**
   * Bật/tắt âm thanh
   */
  setEnabled(enabled: boolean): void {
    this._enabled = enabled;
  }

  /**
   * Đặt volume
   */
  setVolume(volume: number): void {
    this._volume = Math.max(0, Math.min(1, volume));
  }

  get enabled(): boolean {
    return this._enabled;
  }

  get volume(): number {
    return this._volume;
  }

  /**
   * Tạo sound config cho webview
   * Webview sẽ sử dụng Web Audio API để tạo âm thanh synthesized
   */
  getSoundConfig(): object {
    return {
      enabled: this._enabled,
      volume: this._volume,
      sounds: {
        generating: { type: 'keyboard', frequency: 800, duration: 0.05 },
        complete: { type: 'chime', frequency: 523, duration: 0.5 },
        click: { type: 'click', frequency: 1000, duration: 0.02 },
        thinking: { type: 'hum', frequency: 200, duration: 2.0 },
      },
    };
  }

  dispose(): void {}
}
