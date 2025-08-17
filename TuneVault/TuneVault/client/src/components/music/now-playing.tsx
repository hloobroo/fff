import { useState } from 'react';
import { 
  ChevronDown, 
  Heart, 
  MoreHorizontal, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Shuffle,
  Repeat,
  List,
  Sliders,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AudioTrack, PlayerState } from '@/types/music';
import { Visualizer } from './visualizer';

interface NowPlayingProps {
  playerState: PlayerState;
  onClose: () => void;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onShowEqualizer: () => void;
  onShowQueue: () => void;
  getVisualizerData?: () => any;
}

export function NowPlaying({
  playerState,
  onClose,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onCycleRepeat,
  onShowEqualizer,
  onShowQueue,
  getVisualizerData
}: NowPlayingProps) {
  const [showLyrics, setShowLyrics] = useState(false);
  const { currentTrack, isPlaying, currentTime, duration, volume, shuffle, repeat } = playerState;

  if (!currentTrack) return null;

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  const getRepeatIcon = () => {
    switch (repeat) {
      case 'track':
        return <Repeat className="h-5 w-5 text-spotify-green" />;
      case 'playlist':
        return <Repeat className="h-5 w-5 text-spotify-green" />;
      default:
        return <Repeat className="h-5 w-5 text-spotify-text" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-purple-900/50 via-spotify-dark to-spotify-dark z-50 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-4 backdrop-blur-sm">
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-white hover:bg-white/10"
          data-testid="button-close-now-playing"
        >
          <ChevronDown className="h-6 w-6" />
        </Button>
        
        <div className="text-center flex-1">
          <p className="text-xs text-spotify-text uppercase tracking-wide">
            Now Playing
          </p>
          <p className="font-medium text-white">
            {currentTrack.album || 'Unknown Album'}
          </p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              data-testid="button-track-options"
            >
              <MoreHorizontal className="h-6 w-6" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-spotify-gray border-spotify-progress">
            <DropdownMenuItem>Add to Playlist</DropdownMenuItem>
            <DropdownMenuItem>Share Track</DropdownMenuItem>
            <DropdownMenuItem>View Album</DropdownMenuItem>
            <DropdownMenuItem>Go to Artist</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="px-8 space-y-8">
        {/* Album Art */}
        <div className="flex justify-center">
          <div className="relative">
            {currentTrack.albumArt ? (
              <img
                src={currentTrack.albumArt}
                alt={`${currentTrack.album} cover`}
                className="w-80 h-80 object-cover rounded-2xl shadow-2xl"
                data-testid="album-art-image"
              />
            ) : (
              <div className="w-80 h-80 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-2xl flex items-center justify-center">
                <span className="text-white text-6xl font-bold">
                  {currentTrack.title.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            
            {/* Visualizer overlay */}
            {getVisualizerData && (
              <div className="absolute bottom-4 left-4 right-4 h-16 rounded-lg bg-black/20 backdrop-blur-sm">
                <Visualizer
                  getVisualizerData={getVisualizerData}
                  isPlaying={isPlaying}
                  type="waveform"
                  className="h-full rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Track Info */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white" data-testid="track-title">
            {currentTrack.title}
          </h1>
          <p className="text-xl text-spotify-text" data-testid="track-artist">
            {currentTrack.artist}
          </p>
          {currentTrack.album && (
            <p className="text-lg text-spotify-text" data-testid="track-album">
              {currentTrack.album}
            </p>
          )}
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div
            className="h-2 bg-spotify-progress rounded-full cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const percentage = x / rect.width;
              onSeek(percentage * duration);
            }}
            data-testid="progress-bar-now-playing"
          >
            <div
              className="h-2 bg-spotify-green rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          <div className="flex justify-between text-sm text-spotify-text">
            <span data-testid="current-time-display">{formatTime(currentTime)}</span>
            <span data-testid="total-time-display">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center space-x-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleShuffle}
            className={`p-3 ${shuffle ? 'text-spotify-green' : 'text-spotify-text'} hover:text-white`}
            data-testid="button-toggle-shuffle"
          >
            <Shuffle className="h-6 w-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevious}
            className="text-white hover:bg-white/10 p-4"
            data-testid="button-previous-now-playing"
          >
            <SkipBack className="h-8 w-8" />
          </Button>
          
          <Button
            onClick={onPlayPause}
            className="bg-white text-spotify-dark hover:scale-105 transition-transform rounded-full w-16 h-16"
            data-testid="button-play-pause-now-playing"
          >
            {isPlaying ? (
              <Pause className="h-8 w-8" />
            ) : (
              <Play className="h-8 w-8 ml-1" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onNext}
            className="text-white hover:bg-white/10 p-4"
            data-testid="button-next-now-playing"
          >
            <SkipForward className="h-8 w-8" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onCycleRepeat}
            className={`p-3 hover:text-white`}
            data-testid="button-cycle-repeat"
          >
            {getRepeatIcon()}
          </Button>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="text-spotify-text hover:text-white"
            data-testid="button-like-now-playing"
          >
            <Heart className="h-6 w-6" />
          </Button>
          
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onShowEqualizer}
              className="text-spotify-text hover:text-white"
              data-testid="button-show-equalizer"
            >
              <Sliders className="h-6 w-6" />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onShowQueue}
              className="text-spotify-text hover:text-white"
              data-testid="button-show-queue-now-playing"
            >
              <List className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center space-x-4">
          <Volume2 className="h-5 w-5 text-spotify-text" />
          <Slider
            value={[volume * 100]}
            onValueChange={(value) => onVolumeChange(value[0] / 100)}
            max={100}
            step={1}
            className="flex-1"
            data-testid="volume-slider-now-playing"
          />
          <span className="text-sm text-spotify-text w-12 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>

        {/* Additional Info */}
        <Card className="bg-spotify-gray/50 border-spotify-progress backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-spotify-text">Duration</p>
                <p className="text-white">{formatTime(duration)}</p>
              </div>
              {currentTrack.genre && (
                <div>
                  <p className="text-spotify-text">Genre</p>
                  <p className="text-white">{currentTrack.genre}</p>
                </div>
              )}
              {currentTrack.year && (
                <div>
                  <p className="text-spotify-text">Year</p>
                  <p className="text-white">{currentTrack.year}</p>
                </div>
              )}
              {currentTrack.bpm && (
                <div>
                  <p className="text-spotify-text">BPM</p>
                  <p className="text-white">{currentTrack.bpm}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom spacing */}
      <div className="h-8" />
    </div>
  );
}
