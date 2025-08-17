import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { EqualizerSettings } from '@/types/music';

interface EqualizerProps {
  settings: EqualizerSettings;
  onSettingsChange: (settings: EqualizerSettings) => void;
  className?: string;
}

const EQ_PRESETS = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  rock: [3, 2, -1, -2, -1, 1, 2, 3, 4, 4],
  pop: [-1, 1, 3, 4, 2, 0, -1, -1, 0, 1],
  classical: [2, 1, 0, 0, 0, 0, -1, -2, -2, -2],
  jazz: [2, 1, 1, 0, -1, -1, 0, 1, 2, 3],
  electronic: [3, 2, 1, 0, -1, 1, 2, 3, 4, 4],
  vocal: [-2, -1, 0, 1, 3, 3, 2, 1, 0, -1],
  bass: [6, 4, 2, 1, 0, -1, -2, -2, -2, -2],
  treble: [-2, -2, -2, -1, 0, 1, 2, 4, 6, 8],
  dance: [4, 3, 1, 0, 0, -1, -1, 0, 2, 3]
};

const FREQUENCY_LABELS = ['31Hz', '62Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'];

export function Equalizer({ settings, onSettingsChange, className }: EqualizerProps) {
  const [activePreset, setActivePreset] = useState(settings.preset);

  const handleEnabledChange = (enabled: boolean) => {
    onSettingsChange({
      ...settings,
      enabled
    });
  };

  const handlePresetChange = (presetName: string) => {
    const presetValues = EQ_PRESETS[presetName as keyof typeof EQ_PRESETS];
    if (!presetValues) return;

    const newSettings: EqualizerSettings = {
      ...settings,
      preset: presetName,
      bands: settings.bands.map((band, index) => ({
        ...band,
        gain: presetValues[index] || 0
      }))
    };

    setActivePreset(presetName);
    onSettingsChange(newSettings);
  };

  const handleBandChange = (index: number, gain: number) => {
    const newBands = [...settings.bands];
    newBands[index] = { ...newBands[index], gain };

    const newSettings: EqualizerSettings = {
      ...settings,
      preset: 'custom',
      bands: newBands
    };

    setActivePreset('custom');
    onSettingsChange(newSettings);
  };

  const resetEqualizer = () => {
    handlePresetChange('flat');
  };

  return (
    <Card className={`bg-spotify-gray border-spotify-progress ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">10-Band Equalizer</CardTitle>
          <div className="flex items-center space-x-2">
            <Label htmlFor="eq-enabled" className="text-sm text-spotify-text">
              Enable
            </Label>
            <Switch
              id="eq-enabled"
              checked={settings.enabled}
              onCheckedChange={handleEnabledChange}
              data-testid="switch-equalizer-enabled"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Presets */}
        <div>
          <Label className="text-sm font-medium text-white mb-3 block">Presets</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.keys(EQ_PRESETS).map((preset) => (
              <Button
                key={preset}
                variant={activePreset === preset ? "default" : "outline"}
                size="sm"
                onClick={() => handlePresetChange(preset)}
                className={`text-xs ${
                  activePreset === preset
                    ? 'bg-spotify-green hover:bg-spotify-light-green text-white'
                    : 'bg-spotify-dark border-spotify-progress text-spotify-text hover:bg-white/10 hover:text-white'
                }`}
                disabled={!settings.enabled}
                data-testid={`button-preset-${preset}`}
              >
                {preset.charAt(0).toUpperCase() + preset.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* EQ Sliders */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <Label className="text-sm font-medium text-white">Frequency Bands</Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetEqualizer}
              className="text-xs text-spotify-text hover:text-white"
              disabled={!settings.enabled}
              data-testid="button-reset-equalizer"
            >
              Reset
            </Button>
          </div>

          <div className="space-y-4">
            {settings.bands.map((band, index) => (
              <div key={band.frequency} className="flex items-center space-x-4">
                <Label className="text-xs text-spotify-text w-12 text-right">
                  {FREQUENCY_LABELS[index]}
                </Label>
                
                <div className="flex-1 px-2">
                  <Slider
                    value={[band.gain]}
                    onValueChange={(value) => handleBandChange(index, value[0])}
                    min={-12}
                    max={12}
                    step={0.5}
                    disabled={!settings.enabled}
                    className="eq-slider"
                    data-testid={`slider-eq-band-${index}`}
                  />
                </div>
                
                <span className="text-xs text-spotify-text w-12 text-left">
                  {band.gain > 0 ? '+' : ''}{band.gain.toFixed(1)}dB
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Visual EQ Display */}
        <div className="bg-spotify-dark rounded-lg p-4">
          <div className="flex items-end justify-center space-x-1 h-24">
            {settings.bands.map((band, index) => {
              const heightPercentage = Math.max(0, (band.gain + 12) / 24 * 100);
              return (
                <div
                  key={index}
                  className="flex flex-col items-center space-y-1"
                  data-testid={`eq-visual-band-${index}`}
                >
                  <div className="w-4 bg-spotify-progress rounded-sm relative overflow-hidden" style={{ height: '80px' }}>
                    <div
                      className="bg-spotify-green absolute bottom-0 left-0 right-0 transition-all duration-200 rounded-sm"
                      style={{ height: `${heightPercentage}%` }}
                    />
                  </div>
                  <span className="text-xs text-spotify-text transform -rotate-45 origin-bottom-left">
                    {FREQUENCY_LABELS[index]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
