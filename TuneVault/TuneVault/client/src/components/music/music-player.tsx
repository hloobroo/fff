import { useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Clock } from 'lucide-react';
import { UploadArea } from './upload-area';
import { TrackList } from './track-list';
import { FloatingPlayer } from './floating-player';
import { NowPlaying } from './now-playing';
import { PlaylistManager } from './playlist-manager';
import { Equalizer } from './equalizer';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { AudioTrack, Playlist, ViewMode } from '@/types/music';
import { musicStore } from '@/lib/music-store';
import { useToast } from '@/hooks/use-toast';

interface MusicPlayerProps {
  tracks: AudioTrack[];
  playlists: Playlist[];
  onTracksUploaded: (tracks: AudioTrack[]) => void;
  onTrackDeleted: (trackId: string) => void;
  onPlaylistsChange: () => void;
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

export function MusicPlayer({
  tracks,
  playlists,
  onTracksUploaded,
  onTrackDeleted,
  onPlaylistsChange,
  currentView,
  onViewChange
}: MusicPlayerProps) {
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const { toast } = useToast();

  const {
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
  } = useMusicPlayer();

  const handleTrackSelect = useCallback(async (track: AudioTrack, queue: AudioTrack[]) => {
    try {
      await playTrack(track, queue);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to play track. The audio file may be corrupted.',
        variant: 'destructive',
      });
    }
  }, [playTrack, toast]);

  const handleTrackMenu = useCallback(async (track: AudioTrack, action: string) => {
    switch (action) {
      case 'delete':
        if (confirm(`Are you sure you want to delete "${track.title}"?`)) {
          onTrackDeleted(track.id);
        }
        break;
      case 'addToPlaylist':
        // TODO: Implement add to playlist functionality
        toast({
          title: 'Feature Coming Soon',
          description: 'Add to playlist functionality will be available soon',
        });
        break;
      case 'addToQueue':
        // TODO: Implement add to queue functionality
        toast({
          title: 'Feature Coming Soon',
          description: 'Add to queue functionality will be available soon',
        });
        break;
      case 'viewInfo':
        // TODO: Implement track info modal
        toast({
          title: 'Track Info',
          description: `${track.title} by ${track.artist}`,
        });
        break;
      case 'like':
        // TODO: Implement like functionality
        toast({
          title: 'Feature Coming Soon',
          description: 'Like functionality will be available soon',
        });
        break;
    }
  }, [onTrackDeleted, toast]);

  const handlePlaylistSelect = useCallback((playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    onViewChange('playlists');
  }, [onViewChange]);

  const handlePlaylistPlay = useCallback(async (playlist: Playlist) => {
    const playlistTracks = tracks.filter(track => playlist.tracks.includes(track.id));
    if (playlistTracks.length > 0) {
      await handleTrackSelect(playlistTracks[0], playlistTracks);
    }
  }, [tracks, handleTrackSelect]);

  const getRecentTracks = (): AudioTrack[] => {
    return tracks
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 6);
  };

  const renderMainContent = () => {
    if (tracks.length === 0) {
      return (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to OffTunes</h2>
            <p className="text-spotify-text text-lg">
              Your personal offline music player. Upload your music files to get started.
            </p>
          </div>
          <UploadArea onTracksUploaded={onTracksUploaded} />
        </div>
      );
    }

    switch (currentView) {
      case 'playlists':
        if (selectedPlaylist) {
          const playlistTracks = tracks.filter(track => 
            selectedPlaylist.tracks.includes(track.id)
          );
          return (
            <div className="p-6 space-y-6">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => setSelectedPlaylist(null)}
                  className="text-spotify-text hover:text-white"
                  data-testid="button-back-to-playlists"
                >
                  ← Back to Playlists
                </Button>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="w-48 h-48 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">
                    {selectedPlaylist.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">{selectedPlaylist.name}</h1>
                  {selectedPlaylist.description && (
                    <p className="text-spotify-text mb-4">{selectedPlaylist.description}</p>
                  )}
                  <p className="text-spotify-text">
                    {playlistTracks.length} songs
                  </p>
                  {playlistTracks.length > 0 && (
                    <Button
                      onClick={() => handlePlaylistPlay(selectedPlaylist)}
                      className="bg-spotify-green hover:bg-spotify-light-green text-white mt-4"
                      data-testid="button-play-playlist"
                    >
                      Play Playlist
                    </Button>
                  )}
                </div>
              </div>
              
              <TrackList
                tracks={playlistTracks}
                currentTrack={playerState.currentTrack}
                isPlaying={playerState.isPlaying}
                onTrackSelect={handleTrackSelect}
                onTrackMenu={handleTrackMenu}
                showSearch={false}
              />
            </div>
          );
        }
        return (
          <div className="p-6">
            <PlaylistManager
              playlists={playlists}
              tracks={tracks}
              onPlaylistSelect={handlePlaylistSelect}
              onPlaylistPlay={handlePlaylistPlay}
              onPlaylistsChange={onPlaylistsChange}
            />
          </div>
        );
        
      case 'library':
      default:
        return (
          <div className="p-6 space-y-8">
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => onViewChange('playlists')}
                className="bg-spotify-green hover:bg-spotify-light-green text-white"
                data-testid="button-view-playlists"
              >
                <Heart className="mr-2 h-4 w-4" />
                Your Playlists
              </Button>
              
              <Button
                variant="outline"
                className="bg-spotify-gray border-spotify-progress text-white hover:bg-white/10"
                data-testid="button-recently-played"
              >
                <Clock className="mr-2 h-4 w-4" />
                Recently Added
              </Button>
            </div>

            {/* Recently Added */}
            {getRecentTracks().length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">Recently Added</h3>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {getRecentTracks().map((track) => (
                    <Card
                      key={track.id}
                      className="bg-spotify-gray border-spotify-progress hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => handleTrackSelect(track, tracks)}
                      data-testid={`recent-track-${track.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="aspect-square mb-3 rounded-lg overflow-hidden">
                          {track.albumArt ? (
                            <img
                              src={track.albumArt}
                              alt={`${track.album} cover`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                              <span className="text-white text-2xl font-bold">
                                {track.title.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <h4 className="font-medium text-white truncate text-sm">{track.title}</h4>
                        <p className="text-spotify-text text-xs truncate">{track.artist}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Area */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Add More Music</h3>
              <UploadArea onTracksUploaded={onTracksUploaded} />
            </div>

            {/* All Songs */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">All Songs</h3>
                <span className="text-spotify-text text-sm">{tracks.length} tracks</span>
              </div>
              
              <TrackList
                tracks={tracks}
                currentTrack={playerState.currentTrack}
                isPlaying={playerState.isPlaying}
                onTrackSelect={handleTrackSelect}
                onTrackMenu={handleTrackMenu}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="relative pb-32">
      {/* Main Content */}
      <div className="min-h-screen">
        {renderMainContent()}
      </div>

      {/* Floating Player */}
      {playerState.currentTrack && (
        <FloatingPlayer
          currentTrack={playerState.currentTrack}
          isPlaying={playerState.isPlaying}
          currentTime={playerState.currentTime}
          duration={playerState.duration}
          volume={playerState.volume}
          onPlayPause={togglePlayPause}
          onPrevious={previousTrack}
          onNext={nextTrack}
          onSeek={seekTo}
          onVolumeChange={setVolume}
          onOpenNowPlaying={() => setShowNowPlaying(true)}
          onShowQueue={() => setShowQueue(true)}
          getVisualizerData={getVisualizerData}
        />
      )}

      {/* Now Playing Full Screen */}
      {showNowPlaying && playerState.currentTrack && (
        <NowPlaying
          playerState={playerState}
          onClose={() => setShowNowPlaying(false)}
          onPlayPause={togglePlayPause}
          onPrevious={previousTrack}
          onNext={nextTrack}
          onSeek={seekTo}
          onVolumeChange={setVolume}
          onToggleShuffle={toggleShuffle}
          onCycleRepeat={cycleRepeat}
          onShowEqualizer={() => setShowEqualizer(true)}
          onShowQueue={() => setShowQueue(true)}
          getVisualizerData={getVisualizerData}
        />
      )}

      {/* Equalizer Modal */}
      {showEqualizer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Equalizer
              settings={eqSettings}
              onSettingsChange={updateEqualizer}
            />
            <div className="mt-4 text-center">
              <Button
                onClick={() => setShowEqualizer(false)}
                className="bg-spotify-green hover:bg-spotify-light-green text-white"
                data-testid="button-close-equalizer"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Queue Modal */}
      {showQueue && (
        <div className="fixed inset-0 bg-spotify-dark z-50 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Queue</h2>
              <Button
                variant="ghost"
                onClick={() => setShowQueue(false)}
                className="text-white hover:bg-white/10"
                data-testid="button-close-queue"
              >
                Close
              </Button>
            </div>
            
            <TrackList
              tracks={playerState.queue}
              currentTrack={playerState.currentTrack}
              isPlaying={playerState.isPlaying}
              onTrackSelect={(track) => {
                const index = playerState.queue.findIndex(t => t.id === track.id);
                if (index !== -1) {
                  handleTrackSelect(track, playerState.queue);
                }
                setShowQueue(false);
              }}
              onTrackMenu={handleTrackMenu}
              showSearch={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
