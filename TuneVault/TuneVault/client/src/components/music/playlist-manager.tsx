import { useState, useEffect } from 'react';
import { Plus, Music, MoreHorizontal, Play, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AudioTrack, Playlist } from '@/types/music';
import { musicStore } from '@/lib/music-store';
import { useToast } from '@/hooks/use-toast';

const createPlaylistSchema = z.object({
  name: z.string().min(1, 'Playlist name is required'),
  description: z.string().optional(),
  isPrivate: z.boolean().default(false),
});

type CreatePlaylistForm = z.infer<typeof createPlaylistSchema>;

interface PlaylistManagerProps {
  playlists: Playlist[];
  tracks: AudioTrack[];
  onPlaylistSelect: (playlist: Playlist) => void;
  onPlaylistPlay: (playlist: Playlist) => void;
  onPlaylistsChange: () => void;
  className?: string;
}

export function PlaylistManager({
  playlists,
  tracks,
  onPlaylistSelect,
  onPlaylistPlay,
  onPlaylistsChange,
  className
}: PlaylistManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const { toast } = useToast();

  const form = useForm<CreatePlaylistForm>({
    resolver: zodResolver(createPlaylistSchema),
    defaultValues: {
      name: '',
      description: '',
      isPrivate: false,
    },
  });

  useEffect(() => {
    if (editingPlaylist) {
      form.reset({
        name: editingPlaylist.name,
        description: editingPlaylist.description || '',
        isPrivate: editingPlaylist.isPrivate,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        isPrivate: false,
      });
    }
  }, [editingPlaylist, form]);

  const onSubmit = async (data: CreatePlaylistForm) => {
    try {
      if (editingPlaylist) {
        // Update existing playlist
        await musicStore.updatePlaylist(editingPlaylist.id, {
          name: data.name,
          description: data.description,
          isPrivate: data.isPrivate,
        });
        toast({
          title: 'Success',
          description: 'Playlist updated successfully',
        });
      } else {
        // Create new playlist
        await musicStore.createPlaylist({
          name: data.name,
          description: data.description,
          tracks: [],
          isPrivate: data.isPrivate,
        });
        toast({
          title: 'Success',
          description: 'Playlist created successfully',
        });
      }

      onPlaylistsChange();
      setIsCreateDialogOpen(false);
      setEditingPlaylist(null);
      form.reset();
    } catch (error) {
      toast({
        title: 'Error',
        description: editingPlaylist 
          ? 'Failed to update playlist'
          : 'Failed to create playlist',
        variant: 'destructive',
      });
    }
  };

  const handleDeletePlaylist = async (playlist: Playlist) => {
    try {
      await musicStore.deletePlaylist(playlist.id);
      onPlaylistsChange();
      toast({
        title: 'Success',
        description: 'Playlist deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete playlist',
        variant: 'destructive',
      });
    }
  };

  const getPlaylistTracks = (playlist: Playlist): AudioTrack[] => {
    return tracks.filter(track => playlist.tracks.includes(track.id));
  };

  const formatDuration = (tracks: AudioTrack[]): string => {
    const totalSeconds = tracks.reduce((sum, track) => sum + track.duration, 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Your Playlists</h2>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-spotify-green hover:bg-spotify-light-green text-white"
              data-testid="button-create-playlist"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Playlist
            </Button>
          </DialogTrigger>
          
          <DialogContent className="bg-spotify-gray border-spotify-progress">
            <DialogHeader>
              <DialogTitle className="text-white">
                {editingPlaylist ? 'Edit Playlist' : 'Create New Playlist'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Name</Label>
                <Input
                  id="name"
                  {...form.register('name')}
                  className="bg-spotify-dark border-spotify-progress text-white"
                  placeholder="My awesome playlist"
                  data-testid="input-playlist-name"
                />
                {form.formState.errors.name && (
                  <p className="text-red-400 text-sm mt-1">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="description" className="text-white">Description (optional)</Label>
                <Textarea
                  id="description"
                  {...form.register('description')}
                  className="bg-spotify-dark border-spotify-progress text-white"
                  placeholder="Tell us about your playlist..."
                  data-testid="input-playlist-description"
                />
              </div>
              
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    setEditingPlaylist(null);
                    form.reset();
                  }}
                  className="bg-spotify-dark border-spotify-progress text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-spotify-green hover:bg-spotify-light-green text-white"
                  data-testid="button-save-playlist"
                >
                  {editingPlaylist ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {playlists.length === 0 ? (
        <Card className="bg-spotify-gray border-spotify-progress">
          <CardContent className="p-8 text-center">
            <Music className="mx-auto h-12 w-12 text-spotify-text mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No playlists yet</h3>
            <p className="text-spotify-text mb-4">
              Create your first playlist to organize your music
            </p>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              className="bg-spotify-green hover:bg-spotify-light-green text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Playlist
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((playlist) => {
            const playlistTracks = getPlaylistTracks(playlist);
            
            return (
              <Card
                key={playlist.id}
                className="bg-spotify-gray border-spotify-progress hover:bg-white/5 transition-colors cursor-pointer group"
                onClick={() => onPlaylistSelect(playlist)}
                data-testid={`playlist-card-${playlist.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-white text-lg truncate">
                        {playlist.name}
                      </CardTitle>
                      {playlist.description && (
                        <p className="text-spotify-text text-sm mt-1 line-clamp-2">
                          {playlist.description}
                        </p>
                      )}
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-spotify-text hover:text-white"
                          onClick={(e) => e.stopPropagation()}
                          data-testid={`button-playlist-menu-${playlist.id}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-spotify-gray border-spotify-progress">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingPlaylist(playlist);
                            setIsCreateDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Playlist
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePlaylist(playlist);
                          }}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Playlist
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-spotify-text">
                      <p>{playlistTracks.length} songs</p>
                      {playlistTracks.length > 0 && (
                        <p>{formatDuration(playlistTracks)}</p>
                      )}
                    </div>
                    
                    {playlistTracks.length > 0 && (
                      <Button
                        size="icon"
                        className="bg-spotify-green hover:bg-spotify-light-green text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlaylistPlay(playlist);
                        }}
                        data-testid={`button-play-playlist-${playlist.id}`}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
