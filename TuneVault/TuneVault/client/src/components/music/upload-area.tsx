import { useCallback, useState } from 'react';
import { Upload, Music, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MetadataParser } from '@/lib/metadata-parser';
import { musicStore } from '@/lib/music-store';
import { AudioTrack, FileUploadProgress } from '@/types/music';

interface UploadAreaProps {
  onTracksUploaded: (tracks: AudioTrack[]) => void;
  className?: string;
}

export function UploadArea({ onTracksUploaded, className }: UploadAreaProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploads, setUploads] = useState<FileUploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = useCallback(async (files: FileList) => {
    const audioFiles = Array.from(files).filter(file => 
      file.type.startsWith('audio/') || 
      /\.(mp3|wav|flac|ogg|m4a|aac)$/i.test(file.name)
    );

    if (audioFiles.length === 0) {
      return;
    }

    setIsUploading(true);
    const uploadProgress: FileUploadProgress[] = audioFiles.map(file => ({
      fileName: file.name,
      progress: 0,
      status: 'pending'
    }));
    setUploads(uploadProgress);

    const processedTracks: AudioTrack[] = [];

    for (let i = 0; i < audioFiles.length; i++) {
      const file = audioFiles[i];
      
      try {
        // Update progress to processing
        setUploads(prev => prev.map((upload, index) => 
          index === i ? { ...upload, status: 'processing', progress: 10 } : upload
        ));

        // Parse metadata and audio
        const trackData = await MetadataParser.parseFile(file);
        
        // Update progress
        setUploads(prev => prev.map((upload, index) => 
          index === i ? { ...upload, progress: 50 } : upload
        ));

        // Store in IndexedDB
        const arrayBuffer = await file.arrayBuffer();
        const track = trackData as AudioTrack;
        await musicStore.addTrack(track, arrayBuffer);
        
        // Generate waveform in background
        if (track.audioBuffer) {
          track.waveform = await MetadataParser.generateWaveform(track.audioBuffer);
        }

        processedTracks.push(track);

        // Update progress to complete
        setUploads(prev => prev.map((upload, index) => 
          index === i ? { ...upload, status: 'complete', progress: 100 } : upload
        ));

      } catch (error) {
        console.error(`Error processing ${file.name}:`, error);
        setUploads(prev => prev.map((upload, index) => 
          index === i ? { 
            ...upload, 
            status: 'error', 
            progress: 0,
            error: error instanceof Error ? error.message : 'Unknown error'
          } : upload
        ));
      }
    }

    onTracksUploaded(processedTracks);
    setIsUploading(false);
    
    // Clear uploads after a delay
    setTimeout(() => setUploads([]), 3000);
  }, [onTracksUploaded]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  if (uploads.length > 0) {
    return (
      <Card className={`bg-spotify-gray border-spotify-progress ${className}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Processing Files</h3>
            {uploads.map((upload, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-spotify-text truncate flex-1">{upload.fileName}</span>
                  <span className="text-white ml-2">
                    {upload.status === 'complete' ? '✓' : 
                     upload.status === 'error' ? '✗' : 
                     `${upload.progress}%`}
                  </span>
                </div>
                <Progress 
                  value={upload.progress} 
                  className="h-1"
                  data-testid={`upload-progress-${index}`}
                />
                {upload.error && (
                  <Alert className="bg-red-900/20 border-red-500/50">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-red-200">
                      {upload.error}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={`transition-colors duration-200 ${
        isDragOver 
          ? 'border-spotify-green bg-spotify-green/10' 
          : 'border-spotify-progress bg-spotify-gray hover:border-spotify-green/50'
      } ${className}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="upload-area"
    >
      <CardContent className="p-8 text-center">
        <div className="space-y-4">
          <Upload className="mx-auto h-12 w-12 text-spotify-text" />
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Drop your music files here
            </h3>
            <p className="text-spotify-text mb-4">
              or click to browse files
            </p>
          </div>
          
          <input
            type="file"
            multiple
            accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.aac"
            className="hidden"
            id="file-input"
            onChange={handleFileInput}
            disabled={isUploading}
            data-testid="file-input"
          />
          
          <Button
            onClick={() => document.getElementById('file-input')?.click()}
            className="bg-spotify-green hover:bg-spotify-light-green text-white"
            disabled={isUploading}
            data-testid="button-browse-files"
          >
            <Music className="mr-2 h-4 w-4" />
            Choose Files
          </Button>
          
          <p className="text-xs text-spotify-text">
            Supports MP3, WAV, FLAC, OGG, M4A, and AAC files
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
