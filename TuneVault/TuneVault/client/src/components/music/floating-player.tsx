import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Heart,
  List,
  Maximize2,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { AudioTrack } from '@/types/music';
import { Visualizer } from './visualizer';

interface FloatingPlayerProps {
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onOpenNowPlaying: () => void;
  onShowQueue: () => void;
  getVisualizerData?: () => any;
}

export function FloatingPlayer({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onOpenNowPlaying,
  onShowQueue,
  getVisualizerData
}: FloatingPlayerProps) {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentTrack) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 glass-morphism border-t border-white/10 z-40">
      {/* Progress Bar */}
      <div 
        className="h-1 bg-spotify-progress cursor-pointer"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const percentage = x / rect.width;
          onSeek(percentage * duration);
        }}
        data-testid="progress-bar"
      >
        <div 
          className="h-1 bg-spotify-green transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div className="flex items-center p-4">
        {/* Track Info */}
        <div className="flex items-center flex-1 min-w-0">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
            {currentTrack.albumArt ? (
              <img
                src={currentTrack.albumArt}
                alt={`${currentTrack.album} cover`}
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">
                  {currentTrack.title.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          
          <div className="min-w-0 flex-1">
            <h4 className="font-medium truncate text-white" data-testid="current-track-title">
              {currentTrack.title}
            </h4>
            <p className="text-spotify-text text-sm truncate" data-testid="current-track-artist">
              {currentTrack.artist}
            </p>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            className="text-spotify-text hover:text-white ml-2"
            data-testid="button-like-track"
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4 mx-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevious}
            className="text-white hover:bg-white/10"
            data-testid="button-previous-track"
          >
            <SkipBack className="h-5 w-5" />
          </Button>
          
          <Button
            onClick={onPlayPause}
            className="bg-white text-spotify-dark hover:scale-105 transition-transform rounded-full w-12 h-12"
            data-testid="button-play-pause"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6 ml-0.5" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onNext}
            className="text-white hover:bg-white/10"
            data-testid="button-next-track"
          >
            <SkipForward className="h-5 w-5" />
          </Button>
        </div>

        {/* Time Display */}
        <div className="hidden sm:flex items-center space-x-2 text-sm text-spotify-text min-w-[100px]">
          <span data-testid="current-time">{formatTime(currentTime)}</span>
          <span>/</span>
          <span data-testid="total-time">{formatTime(duration)}</span>
        </div>

        {/* Volume Control */}
        <div className="hidden md:flex items-center space-x-2 ml-4 min-w-[120px]">
          <Volume2 className="h-4 w-4 text-spotify-text" />
          <Slider
            value={[volume * 100]}
            onValueChange={(value) => onVolumeChange(value[0] / 100)}
            max={100}
            step={1}
            className="w-20"
            data-testid="volume-slider"
          />
        </div>

        {/* Additional Controls */}
        <div className="flex items-center space-x-2 ml-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onShowQueue}
            className="text-spotify-text hover:text-white"
            data-testid="button-show-queue"
          >
            <List className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenNowPlaying}
            className="text-spotify-text hover:text-white"
            data-testid="button-open-now-playing"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Visualizer */}
      {getVisualizerData && (
        <Visualizer
          getVisualizerData={getVisualizerData}
          isPlaying={isPlaying}
          className="h-2"
        />
      )}
    </div>
  );
}
