import { useState, useCallback, useEffect, useRef } from 'react';
import { AudioTrack, PlayerState, EqualizerSettings } from '@/types/music';
import { AudioEngine } from '@/lib/audio-engine';
import { musicStore } from '@/lib/music-store';

const initialPlayerState: PlayerState = {
  currentTrack: null,
  isPlaying: false,
  volume: 0.8,
  currentTime: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',
  queue: [],
  queueIndex: -1,
  crossfadeDuration: 3,
};

const initialEqSettings: EqualizerSettings = {
  enabled: false,
  preset: 'flat',
  bands: [
    { frequency: 31, gain: 0 },
    { frequency: 62, gain: 0 },
    { frequency: 125, gain: 0 },
    { frequency: 250, gain: 0 },
    { frequency: 500, gain: 0 },
    { frequency: 1000, gain: 0 },
    { frequency: 2000, gain: 0 },
    { frequency: 4000, gain: 0 },
    { frequency: 8000, gain: 0 },
    { frequency: 16000, gain: 0 },
  ],
};

export function useMusicPlayer() {
  const [playerState, setPlayerState] = useState<PlayerState>(initialPlayerState);
  const [eqSettings, setEqSettings] = useState<EqualizerSettings>(initialEqSettings);
  const audioEngineRef = useRef<AudioEngine | null>(null);

  // Initialize audio engine
  useEffect(() => {
    audioEngineRef.current = new AudioEngine();
    
    audioEngineRef.current.onTimeUpdate((currentTime) => {
      setPlayerState(prev => ({ ...prev, currentTime }));
    });

    audioEngineRef.current.onEnded(() => {
      handleTrackEnded();
    });

    // Load saved settings
    loadSettings();

    return () => {
      audioEngineRef.current?.destroy();
    };
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await musicStore.getSettings();
      setPlayerState(prev => ({
        ...prev,
        volume: settings.volume,
        shuffle: settings.shuffleMode,
        repeat: settings.repeatMode as PlayerState['repeat'],
        crossfadeDuration: settings.crossfadeDuration,
      }));

      if (settings.eqSettings) {
        const eq = JSON.parse(settings.eqSettings);
        setEqSettings(eq);
        audioEngineRef.current?.setEqualizer(eq);
      }

      audioEngineRef.current?.setVolume(settings.volume);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async (updates: Partial<PlayerState & { eqSettings?: EqualizerSettings }>) => {
    try {
      await musicStore.updateSettings({
        volume: updates.volume,
        shuffleMode: updates.shuffle,
        repeatMode: updates.repeat,
        crossfadeDuration: updates.crossfadeDuration,
        eqSettings: updates.eqSettings ? JSON.stringify(updates.eqSettings) : undefined,
        lastPlayedTrackId: updates.currentTrack?.id,
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const loadTrackAudio = async (track: AudioTrack): Promise<AudioTrack> => {
    if (track.audioBuffer) return track;

    try {
      const audioData = await musicStore.getTrackAudioData(track.id);
      if (!audioData) throw new Error('Audio data not found');

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(audioData.slice(0));
      audioContext.close();

      return { ...track, audioBuffer };
    } catch (error) {
      console.error('Failed to load track audio:', error);
      throw error;
    }
  };

  const playTrack = useCallback(async (track: AudioTrack, queue?: AudioTrack[]) => {
    try {
      const trackWithAudio = await loadTrackAudio(track);
      
      setPlayerState(prev => ({
        ...prev,
        currentTrack: trackWithAudio,
        duration: trackWithAudio.duration,
        queue: queue || prev.queue,
        queueIndex: queue ? queue.findIndex(t => t.id === track.id) : prev.queueIndex,
      }));

      await audioEngineRef.current?.loadTrack(trackWithAudio);
      await audioEngineRef.current?.play();
      
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
      saveSettings({ currentTrack: trackWithAudio });
    } catch (error) {
      console.error('Failed to play track:', error);
    }
  }, []);

  const togglePlayPause = useCallback(async () => {
    const audioEngine = audioEngineRef.current;
    if (!audioEngine) return;

    if (playerState.isPlaying) {
      audioEngine.pause();
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    } else {
      if (playerState.currentTrack) {
        await audioEngine.play();
        setPlayerState(prev => ({ ...prev, isPlaying: true }));
      }
    }
  }, [playerState.isPlaying, playerState.currentTrack]);

  const seekTo = useCallback((time: number) => {
    audioEngineRef.current?.seekTo(time);
    setPlayerState(prev => ({ ...prev, currentTime: time }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    audioEngineRef.current?.setVolume(volume);
    setPlayerState(prev => ({ ...prev, volume }));
    saveSettings({ volume });
  }, []);

  const getNextTrackIndex = (currentIndex: number, queue: AudioTrack[], shuffle: boolean, repeat: string): number => {
    if (queue.length === 0) return -1;
    
    if (repeat === 'track') return currentIndex;
    
    if (shuffle) {
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * queue.length);
      } while (nextIndex === currentIndex && queue.length > 1);
      return nextIndex;
    }
    
    const nextIndex = currentIndex + 1;
    if (nextIndex >= queue.length) {
      return repeat === 'playlist' ? 0 : -1;
    }
    
    return nextIndex;
  };

  const getPreviousTrackIndex = (currentIndex: number, queue: AudioTrack[]): number => {
    if (queue.length === 0) return -1;
    const prevIndex = currentIndex - 1;
    return prevIndex < 0 ? queue.length - 1 : prevIndex;
  };

  const nextTrack = useCallback(async () => {
    const { queue, queueIndex, shuffle, repeat } = playerState;
    const nextIndex = getNextTrackIndex(queueIndex, queue, shuffle, repeat);
    
    if (nextIndex !== -1 && queue[nextIndex]) {
      await playTrack(queue[nextIndex], queue);
      setPlayerState(prev => ({ ...prev, queueIndex: nextIndex }));
    }
  }, [playerState, playTrack]);

  const previousTrack = useCallback(async () => {
    const { queue, queueIndex } = playerState;
    const prevIndex = getPreviousTrackIndex(queueIndex, queue);
    
    if (prevIndex !== -1 && queue[prevIndex]) {
      await playTrack(queue[prevIndex], queue);
      setPlayerState(prev => ({ ...prev, queueIndex: prevIndex }));
    }
  }, [playerState, playTrack]);

  const handleTrackEnded = useCallback(() => {
    nextTrack();
  }, [nextTrack]);

  const toggleShuffle = useCallback(() => {
    setPlayerState(prev => {
      const newShuffle = !prev.shuffle;
      saveSettings({ shuffle: newShuffle });
      return { ...prev, shuffle: newShuffle };
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setPlayerState(prev => {
      const modes: PlayerState['repeat'][] = ['off', 'playlist', 'track'];
      const currentIndex = modes.indexOf(prev.repeat);
      const newRepeat = modes[(currentIndex + 1) % modes.length];
      saveSettings({ repeat: newRepeat });
      return { ...prev, repeat: newRepeat };
    });
  }, []);

  const updateEqualizer = useCallback((newSettings: EqualizerSettings) => {
    setEqSettings(newSettings);
    audioEngineRef.current?.setEqualizer(newSettings);
    saveSettings({ eqSettings: newSettings });
  }, []);

  const getVisualizerData = useCallback(() => {
    return audioEngineRef.current?.getVisualizerData();
  }, []);

  return {
    playerState,
    eqSettings,
    playTrack,
    togglePlayPause,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    updateEqualizer,
    getVisualizerData,
  };
}
