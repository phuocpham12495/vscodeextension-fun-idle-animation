import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { AnimationPack } from '../ai-state/aiStateTypes';

/**
 * ThemeEngine - Quản lý và tải theme packs
 */
export class ThemeEngine implements vscode.Disposable {
  private _themes: Map<string, AnimationPack> = new Map();
  private _currentThemeId: string = 'cyberpunk';
  private _extensionPath: string;

  constructor(extensionPath: string) {
    this._extensionPath = extensionPath;
    this._loadBuiltInThemes();
  }

  /**
   * Tải themes mặc định
   */
  private _loadBuiltInThemes(): void {
    const themesDir = path.join(this._extensionPath, 'themes');
    
    if (!fs.existsSync(themesDir)) {
      this._registerDefaultThemes();
      return;
    }

    try {
      const themeFolders = fs.readdirSync(themesDir, { withFileTypes: true })
        .filter(d => d.isDirectory());

      for (const folder of themeFolders) {
        const themeJsonPath = path.join(themesDir, folder.name, 'theme.json');
        if (fs.existsSync(themeJsonPath)) {
          const themeData = JSON.parse(fs.readFileSync(themeJsonPath, 'utf-8'));
          this._themes.set(themeData.id || folder.name, themeData);
        }
      }
    } catch {
      this._registerDefaultThemes();
    }

    // Ensure all default themes exist
    if (!this._themes.has('cyberpunk')) {
      this._registerDefaultThemes();
    }
  }

  /**
   * Đăng ký themes mặc định (không cần file)
   */
  private _registerDefaultThemes(): void {
    this._themes.set('cyberpunk', {
      id: 'cyberpunk',
      name: 'Cyberpunk',
      author: 'Fun Idle Animation',
      version: '1.0.0',
      colors: {
        primary: '#0a0e1a',
        secondary: '#111827',
        accent: '#00f0ff',
        background: '#0a0e1a',
        glow: 'rgba(0, 240, 255, 0.4)',
      },
      assets: {},
      progressMessages: [
        'Hacking the mainframe... 🔐',
        'Downloading cyberware... 🦾',
        'Bypassing ICE... 🧊',
        'Uploading to the Net... 🌐',
      ],
    });

    this._themes.set('medieval', {
      id: 'medieval',
      name: 'Medieval',
      author: 'Fun Idle Animation',
      version: '1.0.0',
      colors: {
        primary: '#1a1207',
        secondary: '#2d1f0e',
        accent: '#d4a017',
        background: '#1a1207',
        glow: 'rgba(212, 160, 23, 0.4)',
      },
      assets: {},
      progressMessages: [
        'Forging the sword... ⚔️',
        'Brewing potions... ⚗️',
        'Summoning dragons... 🐉',
        'Reading ancient scrolls... 📜',
      ],
    });

    this._themes.set('anime', {
      id: 'anime',
      name: 'Anime',
      author: 'Fun Idle Animation',
      version: '1.0.0',
      colors: {
        primary: '#1a0a2e',
        secondary: '#2d1b4e',
        accent: '#ff6b9d',
        background: '#1a0a2e',
        glow: 'rgba(255, 107, 157, 0.4)',
      },
      assets: {},
      progressMessages: [
        'Powering up... 💪✨',
        'Final form loading... 🔥',
        'Nani?! Processing... 😱',
        'Kawaii compilation... 🌸',
      ],
    });

    this._themes.set('meme', {
      id: 'meme',
      name: 'Meme',
      author: 'Fun Idle Animation',
      version: '1.0.0',
      colors: {
        primary: '#0d1117',
        secondary: '#161b22',
        accent: '#39d353',
        background: '#0d1117',
        glow: 'rgba(57, 211, 83, 0.4)',
      },
      assets: {},
      progressMessages: [
        'This is fine... 🔥🐶',
        'Stonks going up... 📈',
        'Trust the process... 🤡',
        'It works on my machine... 🤷',
      ],
    });
  }

  /**
   * Lấy theme hiện tại
   */
  get currentTheme(): AnimationPack | undefined {
    return this._themes.get(this._currentThemeId);
  }

  /**
   * Lấy theme theo ID
   */
  getTheme(id: string): AnimationPack | undefined {
    return this._themes.get(id);
  }

  /**
   * Đặt theme hiện tại
   */
  setTheme(id: string): AnimationPack | undefined {
    if (this._themes.has(id)) {
      this._currentThemeId = id;
      return this._themes.get(id);
    }
    return undefined;
  }

  /**
   * Lấy danh sách tất cả themes
   */
  getAllThemes(): AnimationPack[] {
    return Array.from(this._themes.values());
  }

  dispose(): void {
    this._themes.clear();
  }
}
