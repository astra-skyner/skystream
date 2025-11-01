import { Sparkles, Heart, Search } from 'lucide-react';
import PropTypes from 'prop-types';
import './LiveTVHero.css';

const LiveTVHero = ({
  onRandomChannel,
  onShowFavorites,
  onSearch,
  showFavoritesActive = false,
}) => {
  const handleSearchSubmit = e => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const query = formData.get('search');
    onSearch?.(query);
  };

  return (
    <div className="livetv-hero">
      {/* Background Image */}
      <div className="livetv-hero__background">
        <img
          src="https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=1920&q=80"
          alt="Live TV"
          className="livetv-hero__bg-image"
        />
        <div className="livetv-hero__gradient" />
      </div>

      {/* Hero Content */}
      <div className="livetv-hero__content">
        <div className="livetv-hero__container">
          <div className="livetv-hero__badge">
            <Sparkles className="livetv-hero__badge-icon" />
            Live from around the world
          </div>

          <h1 className="livetv-hero__title">Your Window to Global Live TV</h1>

          <p className="livetv-hero__description">
            Stream live channels from every corner of the world. From breaking news to live sports,
            entertainment to music - all in one place.
          </p>

          {/* Search Bar */}
          <form className="livetv-hero__search" onSubmit={handleSearchSubmit}>
            <div className="livetv-hero__search-wrapper">
              <Search className="livetv-hero__search-icon" />
              <input
                type="text"
                name="search"
                placeholder="Search channels, countries, categories..."
                className="livetv-hero__search-input"
              />
            </div>
          </form>

          {/* Action Buttons */}
          <div className="livetv-hero__actions">
            <button
              className="livetv-hero__button livetv-hero__button--primary"
              onClick={onRandomChannel}
            >
              <Sparkles className="livetv-hero__button-icon" />
              Explore Random Channel
            </button>

            <button
              className={`livetv-hero__button livetv-hero__button--secondary ${showFavoritesActive ? 'active' : ''}`}
              onClick={onShowFavorites}
            >
              <Heart className="livetv-hero__button-icon" />
              {showFavoritesActive ? 'Show All Channels' : 'My Favorites'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

LiveTVHero.propTypes = {
  onRandomChannel: PropTypes.func,
  onShowFavorites: PropTypes.func,
  onSearch: PropTypes.func,
  showFavoritesActive: PropTypes.bool,
};

export default LiveTVHero;
