import { useState, useMemo } from 'react';
import { Search, ArrowLeft, Music, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { AudioTrack, Playlist, SearchResult } from '@/types/music';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tracks: AudioTrack[];
  playlists: Playlist[];
  onTrackSelect?: (track: AudioTrack) => void;
  onPlaylistSelect?: (playlist: Playlist) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  tracks,
  playlists,
  onTrackSelect,
  onPlaylistSelect
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Electronic', 'Rock', 'Jazz'
  ]);

  const searchResults: SearchResult = useMemo(() => {
    if (!query.trim()) {
      return { tracks: [], playlists: [], query: '' };
    }

    const searchTerm = query.toLowerCase();
    
    const filteredTracks = tracks.filter(track =>
      track.title.toLowerCase().includes(searchTerm) ||
      track.artist.toLowerCase().includes(searchTerm) ||
      track.album?.toLowerCase().includes(searchTerm) ||
      track.genre?.toLowerCase().includes(searchTerm)
    );

    const filteredPlaylists = playlists.filter(playlist =>
      playlist.name.toLowerCase().includes(searchTerm) ||
      playlist.description?.toLowerCase().includes(searchTerm)
    );

    return {
      tracks: filteredTracks,
      playlists: filteredPlaylists,
      query: searchTerm
    };
  }, [query, tracks, playlists]);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.trim() && !recentSearches.includes(searchQuery)) {
      setRecentSearches(prev => [searchQuery, ...prev.slice(0, 4)]);
    }
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleTrackClick = (track: AudioTrack) => {
    onTrackSelect?.(track);
    onClose();
  };

  const handlePlaylistClick = (playlist: Playlist) => {
    onPlaylistSelect?.(playlist);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-spotify-dark z-50 overflow-y-auto">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/10"
            data-testid="button-close-search"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-spotify-text" />
            <Input
              placeholder="Search songs, artists, albums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 bg-spotify-gray border-spotify-progress text-white placeholder-spotify-text text-lg py-3"
              autoFocus
              data-testid="input-search-modal"
            />
          </div>
        </div>

        {/* Search Results */}
        {query.trim() ? (
          <div className="space-y-6">
            {/* Tracks Results */}
            {searchResults.tracks.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">
                  Songs ({searchResults.tracks.length})
                </h3>
                <div className="space-y-2">
                  {searchResults.tracks.slice(0, 10).map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                      onClick={() => handleTrackClick(track)}
                      data-testid={`search-track-${track.id}`}
                    >
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                        {track.albumArt ? (
                          <img
                            src={track.albumArt}
                            alt={`${track.album} cover`}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                            <Music className="h-6 w-6 text-white" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate">{track.title}</h4>
                        <p className="text-spotify-text text-sm truncate">
                          {track.artist}
                          {track.album && ` • ${track.album}`}
                        </p>
                      </div>
                      
                      <span className="text-spotify-text text-sm">
                        {formatDuration(track.duration)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Playlists Results */}
            {searchResults.playlists.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">
                  Playlists ({searchResults.playlists.length})
                </h3>
                <div className="space-y-2">
                  {searchResults.playlists.map((playlist) => (
                    <div
                      key={playlist.id}
                      className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                      onClick={() => handlePlaylistClick(playlist)}
                      data-testid={`search-playlist-${playlist.id}`}
                    >
                      <div className="w-12 h-12 bg-spotify-progress rounded-lg flex items-center justify-center mr-4">
                        <Music className="h-6 w-6 text-spotify-text" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate">{playlist.name}</h4>
                        <p className="text-spotify-text text-sm truncate">
                          {playlist.tracks.length} songs
                          {playlist.description && ` • ${playlist.description}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {searchResults.tracks.length === 0 && searchResults.playlists.length === 0 && (
              <Card className="bg-spotify-gray border-spotify-progress">
                <CardContent className="p-8 text-center">
                  <Search className="mx-auto h-12 w-12 text-spotify-text mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
                  <p className="text-spotify-text">
                    Try adjusting your search or check the spelling
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          /* Recent Searches / Browse */
          <div className="space-y-6">
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Recent Searches</h3>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <div
                      key={index}
                      className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                      onClick={() => handleSearch(search)}
                      data-testid={`recent-search-${index}`}
                    >
                      <Clock className="h-5 w-5 text-spotify-text mr-4" />
                      <span className="text-white">{search}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Browse Categories */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Browse Your Library</h3>
              <div className="grid grid-cols-2 gap-4">
                <Card 
                  className="bg-gradient-to-br from-purple-500 to-pink-600 border-0 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => handleSearch('electronic')}
                  data-testid="browse-electronic"
                >
                  <CardContent className="p-6">
                    <h4 className="text-white font-bold text-lg">Electronic</h4>
                  </CardContent>
                </Card>
                
                <Card 
                  className="bg-gradient-to-br from-green-500 to-teal-600 border-0 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => handleSearch('rock')}
                  data-testid="browse-rock"
                >
                  <CardContent className="p-6">
                    <h4 className="text-white font-bold text-lg">Rock</h4>
                  </CardContent>
                </Card>
                
                <Card 
                  className="bg-gradient-to-br from-orange-500 to-red-600 border-0 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => handleSearch('jazz')}
                  data-testid="browse-jazz"
                >
                  <CardContent className="p-6">
                    <h4 className="text-white font-bold text-lg">Jazz</h4>
                  </CardContent>
                </Card>
                
                <Card 
                  className="bg-gradient-to-br from-blue-500 to-indigo-600 border-0 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => handleSearch('classical')}
                  data-testid="browse-classical"
                >
                  <CardContent className="p-6">
                    <h4 className="text-white font-bold text-lg">Classical</h4>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Quick Stats */}
            <Card className="bg-spotify-gray border-spotify-progress">
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-spotify-green">{tracks.length}</p>
                    <p className="text-spotify-text text-sm">Songs</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-spotify-green">{playlists.length}</p>
                    <p className="text-spotify-text text-sm">Playlists</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
