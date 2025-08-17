import { useState, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  MoreHorizontal, 
  Clock, 
  Heart,
  Music,
  Search,
  Filter,
  Shuffle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AudioTrack, SortBy, SortOrder } from '@/types/music';

interface TrackListProps {
  tracks: AudioTrack[];
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onTrackSelect: (track: AudioTrack, queue: AudioTrack[]) => void;
  onTrackMenu?: (track: AudioTrack, action: string) => void;
  showSearch?: boolean;
  showAlbumArt?: boolean;
  className?: string;
}

export function TrackList({
  tracks,
  currentTrack,
  isPlaying,
  onTrackSelect,
  onTrackMenu,
  showSearch = true,
  showAlbumArt = true,
  className
}: TrackListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('title');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const filteredAndSortedTracks = useMemo(() => {
    let filtered = tracks;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = tracks.filter(track =>
        track.title.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query) ||
        track.album?.toLowerCase().includes(query) ||
        track.genre?.toLowerCase().includes(query)
      );
    }

    // Sort tracks
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'artist':
          comparison = a.artist.localeCompare(b.artist);
          break;
        case 'album':
          comparison = (a.album || '').localeCompare(b.album || '');
          break;
        case 'duration':
          comparison = a.duration - b.duration;
          break;
        case 'dateAdded':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [tracks, searchQuery, sortBy, sortOrder]);

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSortChange = (newSortBy: SortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const shuffleAll = () => {
    if (filteredAndSortedTracks.length > 0) {
      const shuffled = [...filteredAndSortedTracks].sort(() => Math.random() - 0.5);
      onTrackSelect(shuffled[0], shuffled);
    }
  };

  if (tracks.length === 0) {
    return (
      <Card className={`bg-spotify-gray border-spotify-progress ${className}`}>
        <CardContent className="p-8 text-center">
          <Music className="mx-auto h-12 w-12 text-spotify-text mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No music yet</h3>
          <p className="text-spotify-text">Upload some music files to get started</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {showSearch && (
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-spotify-text" />
            <Input
              placeholder="Search songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-spotify-gray border-spotify-progress text-white placeholder-spotify-text"
              data-testid="input-search-tracks"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="bg-spotify-gray border-spotify-progress text-white hover:bg-white/10"
                data-testid="button-sort-tracks"
              >
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-spotify-gray border-spotify-progress">
              <DropdownMenuItem onClick={() => handleSortChange('title')}>
                Sort by Title {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('artist')}>
                Sort by Artist {sortBy === 'artist' && (sortOrder === 'asc' ? '↑' : '↓')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('album')}>
                Sort by Album {sortBy === 'album' && (sortOrder === 'asc' ? '↑' : '↓')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('duration')}>
                Sort by Duration {sortBy === 'duration' && (sortOrder === 'asc' ? '↑' : '↓')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('dateAdded')}>
                Sort by Date Added {sortBy === 'dateAdded' && (sortOrder === 'asc' ? '↑' : '↓')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={shuffleAll}
            className="bg-spotify-green hover:bg-spotify-light-green text-white"
            data-testid="button-shuffle-all"
          >
            <Shuffle className="h-4 w-4 mr-2" />
            Shuffle All
          </Button>
        </div>
      )}

      <div className="space-y-1">
        {filteredAndSortedTracks.map((track, index) => {
          const isCurrentTrack = currentTrack?.id === track.id;
          
          return (
            <div
              key={track.id}
              className={`flex items-center p-3 rounded-lg transition-colors cursor-pointer track-item group ${
                isCurrentTrack ? 'bg-spotify-green/20' : 'hover:bg-white/10'
              }`}
              onClick={() => onTrackSelect(track, filteredAndSortedTracks)}
              data-testid={`track-item-${track.id}`}
            >
              {/* Album Art / Play Button */}
              <div className="relative mr-4 flex-shrink-0">
                {showAlbumArt && track.albumArt ? (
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
                
                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {isCurrentTrack && isPlaying ? (
                    <Pause className="h-6 w-6 text-white" />
                  ) : (
                    <Play className="h-6 w-6 text-white" />
                  )}
                </div>
              </div>

              {/* Track Info */}
              <div className="flex-1 min-w-0">
                <h4 className={`font-medium truncate ${isCurrentTrack ? 'text-spotify-green' : 'text-white'}`}>
                  {track.title}
                </h4>
                <p className="text-spotify-text text-sm truncate">
                  {track.artist}
                  {track.album && ` • ${track.album}`}
                </p>
              </div>

              {/* Duration */}
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-spotify-text hover:text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTrackMenu?.(track, 'like');
                  }}
                  data-testid={`button-like-${track.id}`}
                >
                  <Heart className="h-4 w-4" />
                </Button>

                <span className="text-spotify-text text-sm min-w-[40px] text-right">
                  {formatDuration(track.duration)}
                </span>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-spotify-text hover:text-white"
                      onClick={(e) => e.stopPropagation()}
                      data-testid={`button-track-menu-${track.id}`}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-spotify-gray border-spotify-progress">
                    <DropdownMenuItem onClick={() => onTrackMenu?.(track, 'addToPlaylist')}>
                      Add to Playlist
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onTrackMenu?.(track, 'addToQueue')}>
                      Add to Queue
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onTrackMenu?.(track, 'viewInfo')}>
                      View Info
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onTrackMenu?.(track, 'delete')}
                      className="text-red-400 hover:text-red-300"
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          );
        })}
      </div>

      {filteredAndSortedTracks.length === 0 && searchQuery && (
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
  );
}
