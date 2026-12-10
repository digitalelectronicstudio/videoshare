'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { VideoCard } from '@/components/VideoCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, ArrowLeft, ArrowRight } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  duration: string;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  isFileUpload: boolean;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  _count: {
    likes: number;
    comments: number;
    views: number;
  };
}

interface SearchResponse {
  videos: Video[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  query: string;
}

function SearchContent(): JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Get initial search query from URL
  useEffect(() => {
    const query = searchParams?.get('q') || '';
    const page = parseInt(searchParams?.get('page') || '1');
    
    if (query) {
      setSearchQuery(query);
      setCurrentPage(page);
      performSearch(query, page);
    }
  }, [searchParams]);

  const performSearch = async (query: string, page: number = 1): Promise<void> => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&page=${page}&limit=12`);
      
      if (response.ok) {
        const data: SearchResponse = await response.json();
        setSearchResults(data);
      } else {
        console.error('Search failed:', response.statusText);
        setSearchResults({ 
          videos: [], 
          pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
          query: query
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({ 
        videos: [], 
        pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
        query: query
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent): void => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const newParams = new URLSearchParams();
      newParams.set('q', searchQuery.trim());
      newParams.set('page', '1');
      router.push(`/search?${newParams.toString()}`);
    }
  };

  const handlePageChange = (newPage: number): void => {
    if (searchResults && searchQuery.trim()) {
      const newParams = new URLSearchParams();
      newParams.set('q', searchQuery.trim());
      newParams.set('page', newPage.toString());
      router.push(`/search?${newParams.toString()}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => router.back()}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Search Videos</h1>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="search"
                placeholder="Search for videos, creators, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-3 text-lg w-full"
                disabled={loading}
              />
              <Button 
                type="submit" 
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                size="sm"
                disabled={loading || !searchQuery.trim()}
              >
                Search
              </Button>
            </div>
          </form>
        </div>

        {/* Search Results */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-flex items-center gap-2 text-muted-foreground">
              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full"></div>
              Searching...
            </div>
          </div>
        )}

        {searchResults && !loading && (
          <div>
            {/* Results Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    Search Results for "{searchResults.query}"
                  </h2>
                  <p className="text-muted-foreground">
                    {searchResults.pagination.total} video{searchResults.pagination.total !== 1 ? 's' : ''} found
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Filter className="w-4 h-4" />
                  Sorted by relevance
                </div>
              </div>
            </div>

            {/* Results Grid */}
            {searchResults.videos.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                  {searchResults.videos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      showChannelInfo={true}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {searchResults.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4">
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!searchResults.pagination.hasPrevPage || loading}
                      className="flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Page {searchResults.pagination.page} of {searchResults.pagination.totalPages}
                      </span>
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!searchResults.pagination.hasNextPage || loading}
                      className="flex items-center gap-2"
                    >
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            ) : (
              /* No Results */
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No videos found
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    No videos match your search for "{searchResults.query}". Try different keywords or check your spelling.
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>🔍 Try broader keywords</p>
                    <p>📝 Check spelling and try again</p>
                    <p>🎬 Browse trending videos instead</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Initial State - No Search Yet */}
        {!searchResults && !loading && (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Search for Videos
              </h3>
              <p className="text-muted-foreground mb-6">
                Find videos by title, description, or creator. Start typing above to begin your search.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>🎬 Search by video title</p>
                <p>📝 Find content by description</p>
                <p>👤 Discover videos by creator</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage(): JSX.Element {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-current border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading search...</p>
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}