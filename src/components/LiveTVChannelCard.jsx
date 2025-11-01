import { Heart, Radio, Tv, Network } from 'lucide-react';
import PropTypes from 'prop-types';
import { getFlagFromName } from '../utils/countryFlags';
import { getQualityBadge, getNetworkDisplayName } from '../services/channelEnrichment';
import './LiveTVChannelCard.css';

const LiveTVChannelCard = ({ channel, isFavorite = false, onToggleFavorite, onClick }) => {
  const {
    nanoid,
    name,
    country,
    category,
    logo,
    iptv_urls = [],
    youtube_urls = [],
    network,
    owners = [],
    streamQuality,
    enriched = false,
  } = channel;

  // Determine if channel is live (has valid stream URLs)
  const isLive = iptv_urls.length > 0 || youtube_urls.length > 0;

  // Get thumbnail - use logo if available
  const thumbnail = logo;
  const hasLogo = !!logo;

  // Get country flag emoji using utility
  const flag = getFlagFromName(country);

  // Get network display name
  const networkName = getNetworkDisplayName(network, owners);

  // Get quality badge
  const qualityBadge = getQualityBadge(streamQuality);

  const handleFavoriteClick = e => {
    e.stopPropagation();
    onToggleFavorite?.(nanoid);
  };

  return (
    <div className="livetv-channel-card" onClick={onClick}>
      {/* Thumbnail */}
      <div className="livetv-channel-card__thumbnail">
        {hasLogo ? (
          <img src={thumbnail} alt={name} loading="lazy" />
        ) : (
          <div className="livetv-channel-card__placeholder">
            <Tv className="livetv-channel-card__placeholder-icon" />
            <span className="livetv-channel-card__placeholder-text">{name}</span>
          </div>
        )}

        {/* Live indicator */}
        {isLive && (
          <div className="livetv-channel-card__live-badge">
            <Radio className="livetv-channel-card__live-icon" />
            LIVE
          </div>
        )}

        {/* Quality badge */}
        {qualityBadge && (
          <div className="livetv-channel-card__quality-badge">
            {qualityBadge}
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

        {/* Network badge */}
        {networkName && (
          <div className="livetv-channel-card__network">
            <Network className="livetv-channel-card__network-icon" />
            <span>{networkName}</span>
          </div>
        )}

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
    network: PropTypes.string,
    owners: PropTypes.arrayOf(PropTypes.string),
    streamQuality: PropTypes.string,
    enriched: PropTypes.bool,
  }).isRequired,
  isFavorite: PropTypes.bool,
  onToggleFavorite: PropTypes.func,
  onClick: PropTypes.func,
};

export default LiveTVChannelCard;
