import { useEffect, useRef, useState } from 'react';
import { VisualizerData } from '@/types/music';

interface VisualizerProps {
  getVisualizerData: () => VisualizerData | undefined;
  isPlaying: boolean;
  className?: string;
  type?: 'bars' | 'waveform' | 'circular';
  barCount?: number;
}

export function Visualizer({
  getVisualizerData,
  isPlaying,
  className = '',
  type = 'bars',
  barCount = 40
}: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateDimensions = () => {
      const rect = canvas.getBoundingClientRect();
      setDimensions({ width: rect.width, height: rect.height });
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      const data = getVisualizerData();
      
      // Clear canvas
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      if (!isPlaying || !data) {
        // Show static bars when not playing
        drawStaticBars(ctx);
      } else {
        switch (type) {
          case 'bars':
            drawFrequencyBars(ctx, data);
            break;
          case 'waveform':
            drawWaveform(ctx, data);
            break;
          case 'circular':
            drawCircularVisualizer(ctx, data);
            break;
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, getVisualizerData, type, dimensions, barCount]);

  const drawStaticBars = (ctx: CanvasRenderingContext2D) => {
    const barWidth = dimensions.width / barCount;
    
    for (let i = 0; i < barCount; i++) {
      const x = i * barWidth;
      const height = 4 + Math.random() * 2; // Small random variation
      
      ctx.fillStyle = '#535353';
      ctx.fillRect(x, dimensions.height - height, barWidth - 1, height);
    }
  };

  const drawFrequencyBars = (ctx: CanvasRenderingContext2D, data: VisualizerData) => {
    const barWidth = dimensions.width / barCount;
    const binSize = Math.floor(data.frequencyData.length / barCount);
    
    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      for (let j = 0; j < binSize; j++) {
        sum += data.frequencyData[i * binSize + j];
      }
      const average = sum / binSize;
      
      const height = (average / 255) * dimensions.height;
      const x = i * barWidth;
      
      // Create gradient
      const gradient = ctx.createLinearGradient(0, dimensions.height, 0, dimensions.height - height);
      gradient.addColorStop(0, '#1DB954');
      gradient.addColorStop(1, '#1ED760');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x, dimensions.height - height, barWidth - 1, height);
    }
  };

  const drawWaveform = (ctx: CanvasRenderingContext2D, data: VisualizerData) => {
    ctx.strokeStyle = '#1DB954';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const sliceWidth = dimensions.width / data.waveformData.length;
    let x = 0;

    for (let i = 0; i < data.waveformData.length; i++) {
      const v = data.waveformData[i] / 128.0;
      const y = (v * dimensions.height) / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.stroke();
  };

  const drawCircularVisualizer = (ctx: CanvasRenderingContext2D, data: VisualizerData) => {
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    const radius = Math.min(centerX, centerY) * 0.7;
    
    const binSize = Math.floor(data.frequencyData.length / barCount);
    const angleStep = (Math.PI * 2) / barCount;
    
    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      for (let j = 0; j < binSize; j++) {
        sum += data.frequencyData[i * binSize + j];
      }
      const average = sum / binSize;
      
      const angle = i * angleStep;
      const barHeight = (average / 255) * radius * 0.5;
      
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + barHeight);
      const y2 = centerY + Math.sin(angle) * (radius + barHeight);
      
      ctx.strokeStyle = '#1DB954';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className={`w-full ${className}`}
      style={{ height: '100%' }}
      data-testid="audio-visualizer"
    />
  );
}
