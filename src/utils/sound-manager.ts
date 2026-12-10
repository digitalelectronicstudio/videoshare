'use client';

// PlayStation-style UI Sound Manager using Web Audio API
export interface SoundSettings {
  enabled: boolean;
  volume: number;
  uiSounds: boolean;
}

export class SoundManager {
  private static instance: SoundManager | null = null;
  private audioContext: AudioContext | null = null;
  private settings: SoundSettings = {
    enabled: true,
    volume: 0.3,
    uiSounds: true,
  };

  // PlayStation UI sound frequencies and configurations
  private soundConfigs = {
    hover: {
      frequency: 800,
      duration: 0.12,
      type: 'sine' as OscillatorType,
      volume: 0.15,
      attack: 0.02,
      decay: 0.08,
    },
    select: {
      frequency: 1200,
      duration: 0.18,
      type: 'triangle' as OscillatorType,
      volume: 0.25,
      attack: 0.03,
      decay: 0.12,
    },
    navigate: {
      frequency: 600,
      duration: 0.15,
      type: 'square' as OscillatorType,
      volume: 0.2,
      attack: 0.02,
      decay: 0.1,
    },
    success: {
      frequency: 1000,
      duration: 0.3,
      type: 'sine' as OscillatorType,
      volume: 0.3,
      attack: 0.05,
      decay: 0.2,
    },
    error: {
      frequency: 300,
      duration: 0.4,
      type: 'sawtooth' as OscillatorType,
      volume: 0.25,
      attack: 0.1,
      decay: 0.25,
    },
  };

  private constructor() {
    this.loadSettings();
    this.initAudioContext();
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  private async initAudioContext(): Promise<void> {
    try {
      // Create AudioContext only in browser environment
      if (typeof window !== 'undefined' && !this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Resume context if it's suspended (required by modern browsers)
        if (this.audioContext.state === 'suspended') {
          await this.audioContext.resume();
        }
      }
    } catch (error) {
      console.warn('Failed to initialize AudioContext:', error);
    }
  }

  private loadSettings(): void {
    if (typeof window !== 'undefined') {
      try {
        const savedSettings = localStorage.getItem('videoShare_soundSettings');
        if (savedSettings) {
          this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
      } catch (error) {
        console.warn('Failed to load sound settings:', error);
      }
    }
  }

  private saveSettings(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('videoShare_soundSettings', JSON.stringify(this.settings));
      } catch (error) {
        console.warn('Failed to save sound settings:', error);
      }
    }
  }

  public updateSettings(newSettings: Partial<SoundSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
  }

  public getSettings(): SoundSettings {
    return { ...this.settings };
  }

  private async ensureAudioContext(): Promise<boolean> {
    if (!this.audioContext) {
      await this.initAudioContext();
    }

    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume AudioContext:', error);
        return false;
      }
    }

    return this.audioContext?.state === 'running';
  }

  private createGainNode(volume: number): GainNode | null {
    if (!this.audioContext) return null;

    const gainNode = this.audioContext.createGain();
    gainNode.connect(this.audioContext.destination);
    gainNode.gain.setValueAtTime(volume * this.settings.volume, this.audioContext.currentTime);
    
    return gainNode;
  }

  private async playTone(config: typeof this.soundConfigs.hover, additionalGain = 1): Promise<void> {
    if (!this.settings.enabled || !this.settings.uiSounds) return;
    
    const ready = await this.ensureAudioContext();
    if (!ready || !this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.createGainNode(config.volume * additionalGain);
      
      if (!gainNode) return;

      // Connect oscillator to gain node
      oscillator.connect(gainNode);
      
      // Configure oscillator
      oscillator.type = config.type;
      oscillator.frequency.setValueAtTime(config.frequency, this.audioContext.currentTime);
      
      // Create ADSR envelope
      const currentTime = this.audioContext.currentTime;
      gainNode.gain.setValueAtTime(0, currentTime);
      gainNode.gain.linearRampToValueAtTime(config.volume * this.settings.volume * additionalGain, currentTime + config.attack);
      gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + config.attack + config.decay);
      
      // Start and stop oscillator
      oscillator.start(currentTime);
      oscillator.stop(currentTime + config.duration);
      
      // Clean up
      oscillator.onended = () => {
        try {
          oscillator.disconnect();
          gainNode.disconnect();
        } catch (error) {
          // Ignore cleanup errors
        }
      };
    } catch (error) {
      console.warn('Failed to play sound:', error);
    }
  }

  // PlayStation-style UI sound effects
  public async playHover(): Promise<void> {
    await this.playTone(this.soundConfigs.hover);
  }

  public async playSelect(): Promise<void> {
    await this.playTone(this.soundConfigs.select);
  }

  public async playNavigate(): Promise<void> {
    await this.playTone(this.soundConfigs.navigate);
  }

  public async playSuccess(): Promise<void> {
    await this.playTone(this.soundConfigs.success);
  }

  public async playError(): Promise<void> {
    await this.playTone(this.soundConfigs.error);
  }

  // Enhanced hover sound with frequency variation for different elements
  public async playVideoHover(index: number = 0): Promise<void> {
    const baseConfig = this.soundConfigs.hover;
    const frequencyVariation = (index % 5) * 50; // Vary frequency slightly based on video index
    const config = {
      ...baseConfig,
      frequency: baseConfig.frequency + frequencyVariation,
    };
    await this.playTone(config);
  }

  // Button hover with different frequency
  public async playButtonHover(): Promise<void> {
    const config = {
      ...this.soundConfigs.hover,
      frequency: 950,
      volume: 0.12,
    };
    await this.playTone(config);
  }

  // Menu navigation sound
  public async playMenuMove(): Promise<void> {
    const config = {
      ...this.soundConfigs.navigate,
      frequency: 700,
      duration: 0.1,
      volume: 0.15,
    };
    await this.playTone(config);
  }

  // Initialize user interaction (required for modern browsers)
  public async initUserInteraction(): Promise<void> {
    if (!this.audioContext) {
      await this.initAudioContext();
    }
    
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
      }
    }
  }

  // Destroy the audio context (cleanup)
  public destroy(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    SoundManager.instance = null;
  }
}

// Global sound manager instance
export const soundManager = SoundManager.getInstance();

// Initialize sound manager on first user interaction
export const initSoundManager = (): void => {
  if (typeof window !== 'undefined') {
    const initOnFirstClick = async (): Promise<void> => {
      await soundManager.initUserInteraction();
      // Remove event listeners after first interaction
      document.removeEventListener('click', initOnFirstClick);
      document.removeEventListener('keydown', initOnFirstClick);
      document.removeEventListener('touchstart', initOnFirstClick);
    };

    // Add event listeners for first user interaction
    document.addEventListener('click', initOnFirstClick, { once: true });
    document.addEventListener('keydown', initOnFirstClick, { once: true });
    document.addEventListener('touchstart', initOnFirstClick, { once: true });
  }
};