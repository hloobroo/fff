import Dexie, { Table } from 'dexie';
import { AudioTrack, Playlist } from '@/types/music';

interface StoredTrack extends Omit<AudioTrack, 'audioBuffer'> {
  audioData: ArrayBuffer;
}

interface StoredPlaylist extends Playlist {}

interface UserSettings {
  id: number;
  volume: number;
  crossfadeDuration: number;
  eqSettings: string;
  shuffleMode: boolean;
  repeatMode: string;
  lastPlayedTrackId: string | null;
}

class MusicDatabase extends Dexie {
  tracks!: Table<StoredTrack>;
  playlists!: Table<StoredPlaylist>;
  settings!: Table<UserSettings>;

  constructor() {
    super('OffTunesDB');
    
    this.version(1).stores({
      tracks: '++id, title, artist, album, genre, year, duration, fileName, createdAt',
      playlists: '++id, name, createdAt, updatedAt',
      settings: '++id'
    });
  }
}

class MusicStore {
  private db: MusicDatabase;

  constructor() {
    this.db = new MusicDatabase();
  }

  async addTrack(track: AudioTrack, audioData: ArrayBuffer): Promise<void> {
    const storedTrack: StoredTrack = {
      ...track,
      audioData
    };
    await this.db.tracks.add(storedTrack);
  }

  async getTrack(id: string): Promise<AudioTrack | undefined> {
    const storedTrack = await this.db.tracks.get(id);
    if (!storedTrack) return undefined;

    const { audioData, ...trackData } = storedTrack;
    return {
      ...trackData,
      audioBuffer: undefined // Will be loaded on demand
    };
  }

  async getAllTracks(): Promise<AudioTrack[]> {
    const storedTracks = await this.db.tracks.toArray();
    return storedTracks.map(({ audioData, ...track }) => ({
      ...track,
      audioBuffer: undefined
    }));
  }

  async getTrackAudioData(id: string): Promise<ArrayBuffer | undefined> {
    const storedTrack = await this.db.tracks.get(id);
    return storedTrack?.audioData;
  }

  async deleteTrack(id: string): Promise<void> {
    await this.db.tracks.delete(id);
  }

  async searchTracks(query: string): Promise<AudioTrack[]> {
    const allTracks = await this.getAllTracks();
    const searchTerm = query.toLowerCase();
    
    return allTracks.filter(track => 
      track.title.toLowerCase().includes(searchTerm) ||
      track.artist.toLowerCase().includes(searchTerm) ||
      track.album?.toLowerCase().includes(searchTerm) ||
      track.genre?.toLowerCase().includes(searchTerm)
    );
  }

  async createPlaylist(playlist: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>): Promise<Playlist> {
    const newPlaylist: Playlist = {
      ...playlist,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await this.db.playlists.add(newPlaylist);
    return newPlaylist;
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return await this.db.playlists.get(id);
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    return await this.db.playlists.toArray();
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<void> {
    await this.db.playlists.update(id, {
      ...updates,
      updatedAt: new Date()
    });
  }

  async deletePlaylist(id: string): Promise<void> {
    await this.db.playlists.delete(id);
  }

  async getSettings(): Promise<UserSettings> {
    const settings = await this.db.settings.toCollection().first();
    return settings || {
      id: 1,
      volume: 0.8,
      crossfadeDuration: 3,
      eqSettings: JSON.stringify({ enabled: false, preset: 'flat', bands: [] }),
      shuffleMode: false,
      repeatMode: 'off',
      lastPlayedTrackId: null
    };
  }

  async updateSettings(settings: Partial<UserSettings>): Promise<void> {
    const existing = await this.getSettings();
    await this.db.settings.put({ ...existing, ...settings });
  }

  async clearAll(): Promise<void> {
    await this.db.tracks.clear();
    await this.db.playlists.clear();
    await this.db.settings.clear();
  }

  async getStorageUsage(): Promise<{ used: number; total: number }> {
    const estimate = await navigator.storage?.estimate?.();
    return {
      used: estimate?.usage || 0,
      total: estimate?.quota || 0
    };
  }
}

export const musicStore = new MusicStore();
