import { AudioTrack, EqualizerSettings, VisualizerData } from '@/types/music';

export class AudioEngine {
  private audioContext: AudioContext;
  private gainNode: GainNode;
  private analyserNode: AnalyserNode;
  private eqNodes: BiquadFilterNode[] = [];
  private sourceNode: AudioBufferSourceNode | null = null;
  private currentTrack: AudioTrack | null = null;
  private isPlaying = false;
  private startTime = 0;
  private pauseTime = 0;
  private onTimeUpdateCallback?: (currentTime: number) => void;
  private onEndedCallback?: () => void;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.gainNode = this.audioContext.createGain();
    this.analyserNode = this.audioContext.createAnalyser();
    
    this.setupAnalyser();
    this.setupEqualizer();
    this.connectNodes();
    this.startTimeTracking();
  }

  private setupAnalyser(): void {
    this.analyserNode.fftSize = 2048;
    this.analyserNode.smoothingTimeConstant = 0.8;
  }

  private setupEqualizer(): void {
    // 10-band equalizer frequencies (Hz)
    const frequencies = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    
    frequencies.forEach((frequency, index) => {
      const filter = this.audioContext.createBiquadFilter();
      
      if (index === 0) {
        filter.type = 'lowshelf';
      } else if (index === frequencies.length - 1) {
        filter.type = 'highshelf';
      } else {
        filter.type = 'peaking';
        filter.Q.value = 1;
      }
      
      filter.frequency.value = frequency;
      filter.gain.value = 0;
      
      this.eqNodes.push(filter);
    });
  }

  private connectNodes(): void {
    // Connect EQ nodes in series
    for (let i = 0; i < this.eqNodes.length; i++) {
      if (i === 0) {
        // First EQ node connects to gain node input
        this.gainNode.connect(this.eqNodes[i]);
      } else {
        // Chain EQ nodes
        this.eqNodes[i - 1].connect(this.eqNodes[i]);
      }
    }
    
    // Last EQ node connects to analyser
    const lastEqNode = this.eqNodes[this.eqNodes.length - 1];
    lastEqNode.connect(this.analyserNode);
    
    // Analyser connects to destination
    this.analyserNode.connect(this.audioContext.destination);
  }

  async loadTrack(track: AudioTrack): Promise<void> {
    if (!track.audioBuffer) {
      throw new Error('Audio buffer not available for track');
    }

    this.currentTrack = track;
    this.stop();
  }

  async play(): Promise<void> {
    if (!this.currentTrack?.audioBuffer) {
      throw new Error('No track loaded');
    }

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    this.stop(); // Stop any currently playing audio

    this.sourceNode = this.audioContext.createBufferSource();
    this.sourceNode.buffer = this.currentTrack.audioBuffer;
    this.sourceNode.connect(this.gainNode);
    
    this.sourceNode.onended = () => {
      this.isPlaying = false;
      this.onEndedCallback?.();
    };

    const startOffset = this.pauseTime;
    this.sourceNode.start(0, startOffset);
    this.startTime = this.audioContext.currentTime - startOffset;
    this.pauseTime = 0;
    this.isPlaying = true;
  }

  pause(): void {
    if (this.sourceNode && this.isPlaying) {
      this.pauseTime = this.audioContext.currentTime - this.startTime;
      this.stop();
    }
  }

  stop(): void {
    if (this.sourceNode) {
      this.sourceNode.stop();
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    this.isPlaying = false;
    this.startTime = 0;
    this.pauseTime = 0;
  }

  setVolume(volume: number): void {
    this.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.audioContext.currentTime);
  }

  getCurrentTime(): number {
    if (!this.isPlaying) return this.pauseTime;
    return this.audioContext.currentTime - this.startTime;
  }

  seekTo(time: number): void {
    if (!this.currentTrack) return;
    
    const wasPlaying = this.isPlaying;
    this.stop();
    this.pauseTime = Math.max(0, Math.min(time, this.currentTrack.duration));
    
    if (wasPlaying) {
      this.play();
    }
  }

  setEqualizer(settings: EqualizerSettings): void {
    if (!settings.enabled) {
      // Reset all bands to 0
      this.eqNodes.forEach(node => {
        node.gain.setValueAtTime(0, this.audioContext.currentTime);
      });
      return;
    }

    settings.bands.forEach((band, index) => {
      if (index < this.eqNodes.length) {
        this.eqNodes[index].gain.setValueAtTime(
          band.gain,
          this.audioContext.currentTime
        );
      }
    });
  }

  getVisualizerData(): VisualizerData {
    const bufferLength = this.analyserNode.frequencyBinCount;
    const frequencyData = new Uint8Array(bufferLength);
    const waveformData = new Uint8Array(bufferLength);
    
    this.analyserNode.getByteFrequencyData(frequencyData);
    this.analyserNode.getByteTimeDomainData(waveformData);

    // Calculate RMS and peak values
    let sum = 0;
    let peak = 0;
    
    for (let i = 0; i < bufferLength; i++) {
      const value = (waveformData[i] - 128) / 128;
      sum += value * value;
      peak = Math.max(peak, Math.abs(value));
    }
    
    const rms = Math.sqrt(sum / bufferLength);

    return {
      frequencyData,
      waveformData,
      rms,
      peak
    };
  }

  onTimeUpdate(callback: (currentTime: number) => void): void {
    this.onTimeUpdateCallback = callback;
  }

  onEnded(callback: () => void): void {
    this.onEndedCallback = callback;
  }

  private startTimeTracking(): void {
    const updateTime = () => {
      if (this.isPlaying && this.onTimeUpdateCallback) {
        this.onTimeUpdateCallback(this.getCurrentTime());
      }
      requestAnimationFrame(updateTime);
    };
    updateTime();
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  destroy(): void {
    this.stop();
    this.audioContext.close();
  }
}
