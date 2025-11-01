import { Heart, Radio } from 'lucide-react';
import PropTypes from 'prop-types';
import './LiveTVChannelCard.css';

const LiveTVChannelCard = ({ channel, isFavorite = false, onToggleFavorite, onClick }) => {
  const { nanoid, name, country, category, logo, iptv_urls = [], youtube_urls = [] } = channel;

  // Determine if channel is live (has valid stream URLs)
  const isLive = iptv_urls.length > 0 || youtube_urls.length > 0;

  // Get thumbnail - use logo if available, otherwise use placeholder
  const thumbnail =
    logo || 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80';

  // Get country flag emoji (simplified - you can enhance this)
  const getCountryFlag = countryName => {
    const flagMap = {
      'United States': '🇺🇸',
      'United Kingdom': '🇬🇧',
      Canada: '🇨🇦',
      Australia: '🇦🇺',
      India: '🇮🇳',
      'South Africa': '🇿🇦',
      France: '🇫🇷',
      Germany: '🇩🇪',
      Spain: '🇪🇸',
      Italy: '🇮🇹',
      Japan: '🇯🇵',
      Brazil: '🇧🇷',
      Mexico: '🇲🇽',
      Argentina: '🇦🇷',
      China: '🇨🇳',
      'South Korea': '🇰🇷',
    };
    return flagMap[countryName] || '🌍';
  };

  const flag = getCountryFlag(country);

  const handleFavoriteClick = e => {
    e.stopPropagation();
    onToggleFavorite?.(nanoid);
  };

  return (
    <div className="livetv-channel-card" onClick={onClick}>
      {/* Thumbnail */}
      <div className="livetv-channel-card__thumbnail">
        <img src={thumbnail} alt={name} loading="lazy" />

        {/* Live indicator */}
        {isLive && (
          <div className="livetv-channel-card__live-badge">
            <Radio className="livetv-channel-card__live-icon" />
            LIVE
          </div>
        )}

        {/* Favorite button */}
        <button
          className={`livetv-channel-card__favorite ${isFavorite ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`livetv-channel-card__favorite-icon ${isFavorite ? 'filled' : ''}`} />
        </button>
      </div>

      {/* Info */}
      <div className="livetv-channel-card__info">
        <div className="livetv-channel-card__header">
          <h3 className="livetv-channel-card__title">{name}</h3>
          <span className="livetv-channel-card__flag">{flag}</span>
        </div>

        <div className="livetv-channel-card__meta">
          <span>{country}</span>
          <span>•</span>
          <span className="livetv-channel-card__category">{category}</span>
        </div>
      </div>
    </div>
  );
};

LiveTVChannelCard.propTypes = {
  channel: PropTypes.shape({
    nanoid: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    country: PropTypes.string,
    category: PropTypes.string,
    logo: PropTypes.string,
    iptv_urls: PropTypes.arrayOf(PropTypes.string),
    youtube_urls: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  isFavorite: PropTypes.bool,
  onToggleFavorite: PropTypes.func,
  onClick: PropTypes.func,
};

export default LiveTVChannelCard;
