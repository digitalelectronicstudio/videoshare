'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Volume2, VolumeX, Play, Gamepad2, Headphones, Settings } from 'lucide-react';
import { useSound } from '@/contexts/SoundContext';

export function SoundSettings(): JSX.Element {
  const { settings, updateSettings, playHover, playSelect, playSuccess, playError } = useSound();
  const [tempVolume, setTempVolume] = useState<number>(settings.volume);

  useEffect(() => {
    setTempVolume(settings.volume);
  }, [settings.volume]);

  const handleVolumeChange = (value: number[]): void => {
    const newVolume = value[0];
    setTempVolume(newVolume);
    updateSettings({ volume: newVolume });
  };

  const handleSoundToggle = (enabled: boolean): void => {
    updateSettings({ enabled });
  };

  const handleUISoundsToggle = (uiSounds: boolean): void => {
    updateSettings({ uiSounds });
  };

  const playTestSound = async (type: 'hover' | 'select' | 'success' | 'error'): Promise<void> => {
    switch (type) {
      case 'hover':
        await playHover();
        break;
      case 'select':
        await playSelect();
        break;
      case 'success':
        await playSuccess();
        break;
      case 'error':
        await playError();
        break;
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Sound Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="w-5 h-5" />
            Audio Settings
          </CardTitle>
          <CardDescription>
            Configure PlayStation-style UI sound effects and audio preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Master Sound Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                <span className="font-medium">Enable Sound Effects</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Turn on/off all audio feedback throughout the platform
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={handleSoundToggle}
            />
          </div>

          {/* UI Sounds Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4" />
                <span className="font-medium">UI Sound Effects</span>
                <Badge variant="secondary" className="text-xs">PlayStation Style</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Enable hover, click, and navigation sounds for interface elements
              </p>
            </div>
            <Switch
              checked={settings.uiSounds}
              onCheckedChange={handleUISoundsToggle}
              disabled={!settings.enabled}
            />
          </div>

          {/* Volume Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {tempVolume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span className="font-medium">Volume Level</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {Math.round(tempVolume * 100)}%
              </span>
            </div>
            <Slider
              value={[tempVolume]}
              onValueChange={handleVolumeChange}
              disabled={!settings.enabled}
              max={1}
              min={0}
              step={0.1}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sound Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            Sound Preview
          </CardTitle>
          <CardDescription>
            Test different PlayStation-style UI sound effects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button
              variant="outline"
              onClick={() => playTestSound('hover')}
              disabled={!settings.enabled || !settings.uiSounds}
              className="h-16 flex flex-col gap-1"
            >
              <Settings className="w-4 h-4" />
              <span className="text-xs">Hover</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => playTestSound('select')}
              disabled={!settings.enabled || !settings.uiSounds}
              className="h-16 flex flex-col gap-1"
            >
              <Play className="w-4 h-4" />
              <span className="text-xs">Select</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => playTestSound('success')}
              disabled={!settings.enabled || !settings.uiSounds}
              className="h-16 flex flex-col gap-1"
            >
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-xs">Success</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => playTestSound('error')}
              disabled={!settings.enabled || !settings.uiSounds}
              className="h-16 flex flex-col gap-1"
            >
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-xs">Error</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Technical Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Technical Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium">Audio System</h4>
              <div className="text-muted-foreground space-y-1">
                <p>• Web Audio API-based</p>
                <p>• Procedurally generated sounds</p>
                <p>• PlayStation UI inspiration</p>
                <p>• Zero external audio files</p>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Sound Features</h4>
              <div className="text-muted-foreground space-y-1">
                <p>• Video card hover effects</p>
                <p>• Button interaction sounds</p>
                <p>• Menu navigation audio</p>
                <p>• Context-aware feedback</p>
              </div>
            </div>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> Sound effects require user interaction to start and are 
              automatically muted during screen recording or when the browser tab is muted.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}