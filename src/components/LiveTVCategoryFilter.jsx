import PropTypes from 'prop-types';
import { Film, Tv, Music, Newspaper, Trophy, Baby, Globe } from 'lucide-react';
import './LiveTVCategoryFilter.css';

const categories = [
  { id: 'all-channels', label: 'All Channels', icon: Globe },
  { id: 'entertainment', label: 'Entertainment', icon: Tv },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'kids', label: 'Kids', icon: Baby },
];

const LiveTVCategoryFilter = ({ activeCategory, onCategoryChange }) => {
  return (
    <div className="livetv-category-filter">
      <div className="livetv-category-filter__container">
        <h2 className="livetv-category-filter__title">Browse by Category</h2>
        <div className="livetv-category-filter__scroll">
          <div className="livetv-category-filter__buttons">
            {categories.map(category => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  className={`livetv-category-filter__button ${isActive ? 'active' : ''}`}
                  onClick={() => onCategoryChange(category.id)}
                >
                  <Icon className="livetv-category-filter__icon" />
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

LiveTVCategoryFilter.propTypes = {
  activeCategory: PropTypes.string.isRequired,
  onCategoryChange: PropTypes.func.isRequired,
};

export default LiveTVCategoryFilter;
