import { AudioTrack } from '@/types/music';

interface RawMetadata {
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  track?: string;
  albumartist?: string;
  composer?: string;
  comment?: string;
  picture?: {
    data: Uint8Array;
    format: string;
  }[];
}

export class MetadataParser {
  static async parseFile(file: File): Promise<Partial<AudioTrack>> {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    try {
      // Read file as array buffer
      const arrayBuffer = await file.arrayBuffer();
      
      // Decode audio to get duration
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));
      const duration = audioBuffer.duration;
      
      // Extract basic metadata from filename if ID3 tags aren't available
      const fileName = file.name;
      const baseName = fileName.replace(/\.[^/.]+$/, '');
      
      // Try to parse metadata from filename patterns
      const metadata = this.parseFilename(baseName);
      
      // Create album art from audio data if available
      let albumArt: string | undefined;
      try {
        albumArt = await this.extractAlbumArt(arrayBuffer);
      } catch (error) {
        console.warn('Could not extract album art:', error);
      }

      const track: Partial<AudioTrack> = {
        id: crypto.randomUUID(),
        title: metadata.title || baseName,
        artist: metadata.artist || 'Unknown Artist',
        album: metadata.album,
        genre: metadata.genre,
        year: metadata.year,
        duration,
        fileSize: file.size,
        fileName: file.name,
        mimeType: file.type,
        albumArt,
        audioBuffer,
        createdAt: new Date()
      };

      return track;
    } catch (error) {
      console.error('Error parsing metadata:', error);
      throw new Error(`Failed to parse audio file: ${error}`);
    } finally {
      audioContext.close();
    }
  }

  private static parseFilename(filename: string): Partial<AudioTrack> {
    const metadata: Partial<AudioTrack> = {};
    
    // Common patterns: "Artist - Title", "Artist - Album - Title", "01 - Title"
    if (filename.includes(' - ')) {
      const parts = filename.split(' - ');
      if (parts.length === 2) {
        // Could be "Artist - Title" or "Track - Title"
        if (isNaN(parseInt(parts[0]))) {
          metadata.artist = parts[0].trim();
          metadata.title = parts[1].trim();
        } else {
          metadata.title = parts[1].trim();
        }
      } else if (parts.length === 3) {
        // "Artist - Album - Title"
        metadata.artist = parts[0].trim();
        metadata.album = parts[1].trim();
        metadata.title = parts[2].trim();
      }
    }
    
    return metadata;
  }

  private static async extractAlbumArt(arrayBuffer: ArrayBuffer): Promise<string | undefined> {
    // This is a simplified implementation
    // In a real app, you'd use a library like music-metadata-browser
    // to properly parse ID3 tags and extract embedded artwork
    
    try {
      // Look for common image headers in the file
      const view = new DataView(arrayBuffer);
      const length = Math.min(arrayBuffer.byteLength, 50000); // Search first 50KB
      
      for (let i = 0; i < length - 10; i++) {
        // Look for JPEG header
        if (view.getUint8(i) === 0xFF && view.getUint8(i + 1) === 0xD8) {
          // Find JPEG end
          for (let j = i + 2; j < length - 1; j++) {
            if (view.getUint8(j) === 0xFF && view.getUint8(j + 1) === 0xD9) {
              const imageData = arrayBuffer.slice(i, j + 2);
              const blob = new Blob([imageData], { type: 'image/jpeg' });
              return URL.createObjectURL(blob);
            }
          }
        }
        
        // Look for PNG header
        if (view.getUint32(i) === 0x89504E47) {
          // Find PNG end (simplified)
          for (let j = i + 8; j < length - 8; j++) {
            if (view.getUint32(j) === 0x49454E44 && view.getUint32(j + 4) === 0xAE426082) {
              const imageData = arrayBuffer.slice(i, j + 8);
              const blob = new Blob([imageData], { type: 'image/png' });
              return URL.createObjectURL(blob);
            }
          }
        }
      }
    } catch (error) {
      console.warn('Error extracting album art:', error);
    }
    
    return undefined;
  }

  static async generateWaveform(audioBuffer: AudioBuffer): Promise<number[]> {
    const sampleRate = audioBuffer.sampleRate;
    const samplesPerPixel = Math.floor(sampleRate * audioBuffer.duration / 1000); // 1000 pixels max
    const channelData = audioBuffer.getChannelData(0);
    const waveform: number[] = [];
    
    for (let i = 0; i < 1000; i++) {
      const start = Math.floor(i * samplesPerPixel);
      const end = Math.min(start + samplesPerPixel, channelData.length);
      
      let max = 0;
      for (let j = start; j < end; j++) {
        max = Math.max(max, Math.abs(channelData[j]));
      }
      
      waveform.push(max);
    }
    
    return waveform;
  }
}
