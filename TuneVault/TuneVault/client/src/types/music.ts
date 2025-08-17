export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  year?: number;
  duration: number;
  fileSize: number;
  fileName: string;
  mimeType: string;
  bpm?: number;
  key?: string;
  audioBuffer?: AudioBuffer;
  waveform?: number[];
  albumArt?: string;
  createdAt: Date;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  tracks: string[];
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlayerState {
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: 'off' | 'track' | 'playlist';
  queue: AudioTrack[];
  queueIndex: number;
  crossfadeDuration: number;
}

export interface EqualizerSettings {
  enabled: boolean;
  preset: string;
  bands: {
    frequency: number;
    gain: number;
  }[];
}

export interface VisualizerData {
  frequencyData: Uint8Array;
  waveformData: Uint8Array;
  rms: number;
  peak: number;
}

export interface SearchResult {
  tracks: AudioTrack[];
  playlists: Playlist[];
  query: string;
}

export interface FileUploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'processing' | 'complete' | 'error';
  error?: string;
}

export type ViewMode = 'library' | 'nowPlaying' | 'search' | 'playlists' | 'settings';

export type SortBy = 'title' | 'artist' | 'album' | 'duration' | 'dateAdded';
export type SortOrder = 'asc' | 'desc';
