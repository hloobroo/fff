import { useState, useEffect } from 'react';
import { Music, Search, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MusicPlayer } from '@/components/music/music-player';
import { SearchModal } from '@/components/music/search-modal';
import { AudioTrack, Playlist, ViewMode } from '@/types/music';
import { musicStore } from '@/lib/music-store';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('library');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadMusicLibrary();
  }, []);

  const loadMusicLibrary = async () => {
    try {
      setIsLoading(true);
      const [loadedTracks, loadedPlaylists] = await Promise.all([
        musicStore.getAllTracks(),
        musicStore.getAllPlaylists()
      ]);
      
      setTracks(loadedTracks);
      setPlaylists(loadedPlaylists);
    } catch (error) {
      console.error('Failed to load music library:', error);
      toast({
        title: 'Error',
        description: 'Failed to load your music library',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTracksUploaded = (newTracks: AudioTrack[]) => {
    setTracks(prev => [...prev, ...newTracks]);
    toast({
      title: 'Success',
      description: `Added ${newTracks.length} track(s) to your library`,
    });
  };

  const handleTrackDeleted = async (trackId: string) => {
    try {
      await musicStore.deleteTrack(trackId);
      setTracks(prev => prev.filter(track => track.id !== trackId));
      
      // Remove track from all playlists
      const updatedPlaylists = playlists.map(playlist => ({
        ...playlist,
        tracks: playlist.tracks.filter(id => id !== trackId)
      }));
      
      // Update playlists in storage
      for (const playlist of updatedPlaylists) {
        if (playlist.tracks.length !== playlists.find(p => p.id === playlist.id)?.tracks.length) {
          await musicStore.updatePlaylist(playlist.id, { tracks: playlist.tracks });
        }
      }
      
      setPlaylists(updatedPlaylists);
      
      toast({
        title: 'Success',
        description: 'Track deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete track',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-spotify-dark flex items-center justify-center">
        <div className="text-center">
          <Music className="h-12 w-12 text-spotify-green mx-auto mb-4 animate-pulse" />
          <h2 className="text-xl font-semibold text-white mb-2">Loading OffTunes</h2>
          <p className="text-spotify-text">Setting up your music library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-spotify-dark text-white">
      {/* Header */}
      <nav className="flex items-center justify-between p-4 bg-spotify-gray border-b border-spotify-progress">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Music className="h-8 w-8 text-spotify-green" />
            <h1 className="text-2xl font-bold text-white">OffTunes</h1>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSearchOpen(true)}
            className="text-spotify-text hover:text-white hover:bg-white/10"
            data-testid="button-open-search"
          >
            <Search className="h-5 w-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="text-spotify-text hover:text-white hover:bg-white/10"
            data-testid="button-open-settings"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative">
        <MusicPlayer
          tracks={tracks}
          playlists={playlists}
          onTracksUploaded={handleTracksUploaded}
          onTrackDeleted={handleTrackDeleted}
          onPlaylistsChange={loadMusicLibrary}
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      </main>

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        tracks={tracks}
        playlists={playlists}
      />
    </div>
  );
}
