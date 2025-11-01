import PropTypes from 'prop-types';
import './LiveTVCountryFilter.css';

const countries = [
  { code: 'us', name: 'United States', flag: '🇺🇸' },
  { code: 'uk', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'in', name: 'India', flag: '🇮🇳' },
  { code: 'jp', name: 'Japan', flag: '🇯🇵' },
  { code: 'br', name: 'Brazil', flag: '🇧🇷' },
  { code: 'fr', name: 'France', flag: '🇫🇷' },
  { code: 'de', name: 'Germany', flag: '🇩🇪' },
  { code: 'es', name: 'Spain', flag: '🇪🇸' },
  { code: 'it', name: 'Italy', flag: '🇮🇹' },
  { code: 'au', name: 'Australia', flag: '🇦🇺' },
  { code: 'ca', name: 'Canada', flag: '🇨🇦' },
  { code: 'mx', name: 'Mexico', flag: '🇲🇽' },
  { code: 'kr', name: 'South Korea', flag: '🇰🇷' },
  { code: 'cn', name: 'China', flag: '🇨🇳' },
  { code: 'za', name: 'South Africa', flag: '🇿🇦' },
];

const LiveTVCountryFilter = ({ selectedCountry, onCountrySelect }) => {
  return (
    <div className="livetv-country-filter">
      <div className="livetv-country-filter__container">
        <h2 className="livetv-country-filter__title">Explore by Country</h2>
        <div className="livetv-country-filter__scroll">
          <div className="livetv-country-filter__buttons">
            {countries.map(country => {
              const isSelected = selectedCountry === country.code;

              return (
                <button
                  key={country.code}
                  className={`livetv-country-filter__button ${isSelected ? 'selected' : ''}`}
                  onClick={() => onCountrySelect(country.code)}
                >
                  <span className="livetv-country-filter__flag">{country.flag}</span>
                  <span className="livetv-country-filter__name">{country.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

LiveTVCountryFilter.propTypes = {
  selectedCountry: PropTypes.string,
  onCountrySelect: PropTypes.func.isRequired,
};

export default LiveTVCountryFilter;
