import PropTypes from 'prop-types';
import { getAllCountries } from '../utils/countryFlags';
import './LiveTVCountryFilter.css';

// Get all countries from the utility (175+ countries)
const allCountries = getAllCountries();

// Sort countries alphabetically by name
const countries = allCountries.sort((a, b) => a.name.localeCompare(b.name));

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
