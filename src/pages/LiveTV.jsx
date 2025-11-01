import { useEffect, useState, useCallback } from 'react';
import LiveTVHero from '../components/LiveTVHero';
import LiveTVCategoryFilter from '../components/LiveTVCategoryFilter';
import LiveTVCountryFilter from '../components/LiveTVCountryFilter';
import LiveTVChannelCard from '../components/LiveTVChannelCard';
import LiveTVPlayer from '../components/LiveTVPlayer';
import ErrorBoundary from '../components/ErrorBoundary';
import { analytics } from '../utils';
import './LiveTV.css';

const LiveTV = () => {
  // State management
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter state
  const [activeCategory, setActiveCategory] = useState('all-channels');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Player state
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // Favorites state
  const [favorites, setFavorites] = useState([]);

  // Track page view
  useEffect(() => {
    analytics.trackPageView('Live TV');
  }, []);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('livetv-favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to load favorites:', err);
      }
    }
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('livetv-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Fetch channels based on active filter
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        setLoading(true);
        setError(null);

        const baseUrl =
          'https://raw.githubusercontent.com/TVGarden/tv-garden-channel-list/refs/heads/main/channels/raw';

        // Determine which endpoint to use
        let url;
        if (selectedCountry) {
          url = `${baseUrl}/countries/${selectedCountry}.json`;
        } else {
          url = `${baseUrl}/categories/${activeCategory}.json`;
        }

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch channels');
        }

        const data = await response.json();
        setChannels(data);
      } catch (err) {
        console.error('Error fetching channels:', err);
        setError('Failed to load channels. Please try again later.');
        setChannels([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChannels();
  }, [activeCategory, selectedCountry]);

  // Toggle favorite
  const toggleFavorite = useCallback(channelId => {
    setFavorites(prev => {
      if (prev.includes(channelId)) {
        return prev.filter(id => id !== channelId);
      }
      return [...prev, channelId];
    });
  }, []);

  // Handle random channel
  const handleRandomChannel = useCallback(() => {
    if (channels.length > 0) {
      const randomChannel = channels[Math.floor(Math.random() * channels.length)];
      handleChannelSelect(randomChannel);
    }
  }, [channels]);

  // Handle show favorites
  const handleShowFavorites = useCallback(() => {
    setShowFavoritesOnly(!showFavoritesOnly);
    setSearchQuery('');
  }, [showFavoritesOnly]);

  // Handle search
  const handleSearch = useCallback(query => {
    setSearchQuery(query);
    setShowFavoritesOnly(false);
  }, []);

  // Handle category change
  const handleCategoryChange = useCallback(category => {
    setActiveCategory(category);
    setSelectedCountry(null);
    setSearchQuery('');
    setShowFavoritesOnly(false);
  }, []);

  // Handle country select
  const handleCountrySelect = useCallback(
    countryCode => {
      if (selectedCountry === countryCode) {
        setSelectedCountry(null);
      } else {
        setSelectedCountry(countryCode);
        setSearchQuery('');
        setShowFavoritesOnly(false);
      }
    },
    [selectedCountry]
  );

  // Handle channel select
  const handleChannelSelect = useCallback(channel => {
    setSelectedChannel(channel);
    setIsPlayerOpen(true);

    // Save to localStorage
    localStorage.setItem('lastWatchedChannel', JSON.stringify(channel));

    // Track channel change
    analytics.trackEvent('Live TV', 'Channel Opened', channel.name);
  }, []);

  // Handle player close
  const handlePlayerClose = useCallback(() => {
    setIsPlayerOpen(false);
    setSelectedChannel(null);
  }, []);

  // Get stream URL from selected channel
  const getStreamUrl = () => {
    if (!selectedChannel) {
      return null;
    }

    // Priority 1: IPTV URLs (HLS streams)
    if (selectedChannel.iptv_urls && selectedChannel.iptv_urls.length > 0) {
      return {
        url: selectedChannel.iptv_urls[0],
        type: 'hls',
      };
    }

    // Priority 2: YouTube URLs
    if (selectedChannel.youtube_urls && selectedChannel.youtube_urls.length > 0) {
      return {
        url: selectedChannel.youtube_urls[0],
        type: 'youtube',
      };
    }

    return null;
  };

  // Filter channels
  const filteredChannels = channels.filter(channel => {
    // Filter by favorites
    if (showFavoritesOnly && !favorites.includes(channel.nanoid)) {
      return false;
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        channel.name.toLowerCase().includes(query) ||
        channel.country?.toLowerCase().includes(query) ||
        channel.category?.toLowerCase().includes(query)
      );
    }

    return true;
  });

  // Get trending channels (first 6)
  const trendingChannels = channels.slice(0, 6);

  return (
    <ErrorBoundary>
      <div className="live-tv-page">
        {/* Hero Section */}
        {!showFavoritesOnly && !searchQuery && (
          <LiveTVHero
            onRandomChannel={handleRandomChannel}
            onShowFavorites={handleShowFavorites}
            onSearch={handleSearch}
            showFavoritesActive={showFavoritesOnly}
          />
        )}

        {/* Trending Section */}
        {!showFavoritesOnly && !searchQuery && trendingChannels.length > 0 && (
          <div className="live-tv-trending">
            <div className="live-tv-container">
              <h2 className="live-tv-section-title">🔥 Trending Now</h2>
              <div className="live-tv-grid live-tv-grid--trending">
                {trendingChannels.map(channel => (
                  <LiveTVChannelCard
                    key={channel.nanoid}
                    channel={channel}
                    isFavorite={favorites.includes(channel.nanoid)}
                    onToggleFavorite={toggleFavorite}
                    onClick={() => handleChannelSelect(channel)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        {!showFavoritesOnly && (
          <>
            <LiveTVCategoryFilter
              activeCategory={activeCategory}
              onCategoryChange={handleCategoryChange}
            />
            <LiveTVCountryFilter
              selectedCountry={selectedCountry}
              onCountrySelect={handleCountrySelect}
            />
          </>
        )}

        {/* Channels Grid */}
        <div className="live-tv-channels">
          <div className="live-tv-container">
            <div className="live-tv-channels-header">
              <h2 className="live-tv-section-title">
                {showFavoritesOnly
                  ? '❤️ My Favorites'
                  : searchQuery
                    ? `Search Results for "${searchQuery}"`
                    : selectedCountry
                      ? 'Filtered Channels'
                      : 'All Channels'}
              </h2>
              <span className="live-tv-channels-count">{filteredChannels.length} channels</span>
            </div>

            {loading && (
              <div className="live-tv-loading">
                <div className="live-tv-spinner" />
                <p>Loading channels...</p>
              </div>
            )}

            {error && (
              <div className="live-tv-error">
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && filteredChannels.length === 0 && (
              <div className="live-tv-empty">
                <p>
                  {showFavoritesOnly
                    ? 'No favorites yet. Start adding channels to your favorites!'
                    : 'No channels found. Try adjusting your filters.'}
                </p>
              </div>
            )}

            {!loading && !error && filteredChannels.length > 0 && (
              <div className="live-tv-grid">
                {filteredChannels.map(channel => (
                  <LiveTVChannelCard
                    key={channel.nanoid}
                    channel={channel}
                    isFavorite={favorites.includes(channel.nanoid)}
                    onToggleFavorite={toggleFavorite}
                    onClick={() => handleChannelSelect(channel)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Player Modal */}
        {isPlayerOpen && selectedChannel && (
          <LiveTVPlayer
            streamData={getStreamUrl()}
            channelName={selectedChannel.name}
            onClose={handlePlayerClose}
            isOpen={isPlayerOpen}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default LiveTV;
