/**
 * IPTV-org API Service
 * Provides access to IPTV-org's comprehensive channel database
 * Documentation: https://github.com/iptv-org/api
 */

const IPTV_ORG_BASE_URL = 'https://iptv-org.github.io/api';

class IPTVOrgAPI {
  constructor() {
    this.cache = {
      channels: null,
      logos: null,
      streams: null,
      countries: null,
      categories: null,
      regions: null,
    };
    this.cacheTimestamps = {};
    this.cacheDuration = 1000 * 60 * 60; // 1 hour
  }

  /**
   * Generic fetch with caching
   */
  async fetchWithCache(endpoint, cacheKey) {
    const now = Date.now();
    const timestamp = this.cacheTimestamps[cacheKey];

    // Return cached data if still valid
    if (this.cache[cacheKey] && timestamp && now - timestamp < this.cacheDuration) {
      return this.cache[cacheKey];
    }

    try {
      const response = await fetch(`${IPTV_ORG_BASE_URL}/${endpoint}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${endpoint}: ${response.statusText}`);
      }

      const data = await response.json();
      this.cache[cacheKey] = data;
      this.cacheTimestamps[cacheKey] = now;

      return data;
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      // Return cached data even if expired, or empty array
      return this.cache[cacheKey] || [];
    }
  }

  /**
   * Fetch all channels
   * @returns {Promise<Array>}
   */
  async fetchChannels() {
    return this.fetchWithCache('channels.json', 'channels');
  }

  /**
   * Fetch all logos
   * @returns {Promise<Array>}
   */
  async fetchLogos() {
    return this.fetchWithCache('logos.json', 'logos');
  }

  /**
   * Fetch all streams
   * @returns {Promise<Array>}
   */
  async fetchStreams() {
    return this.fetchWithCache('streams.json', 'streams');
  }

  /**
   * Fetch all countries
   * @returns {Promise<Array>}
   */
  async fetchCountries() {
    return this.fetchWithCache('countries.json', 'countries');
  }

  /**
   * Fetch all categories
   * @returns {Promise<Array>}
   */
  async fetchCategories() {
    return this.fetchWithCache('categories.json', 'categories');
  }

  /**
   * Fetch all regions
   * @returns {Promise<Array>}
   */
  async fetchRegions() {
    return this.fetchWithCache('regions.json', 'regions');
  }

  /**
   * Find IPTV-org channel by name matching
   * @param {string} channelName - Channel name from TV Garden
   * @param {string} countryCode - Country code (optional, helps with matching)
   * @returns {Promise<Object|null>}
   */
  async findChannelByName(channelName, countryCode = null) {
    const channels = await this.fetchChannels();
    if (!channels || channels.length === 0) return null;

    const normalizedName = channelName.toLowerCase().trim();

    // Try exact match first
    let match = channels.find(ch => {
      const matches = ch.name.toLowerCase() === normalizedName;
      return countryCode ? matches && ch.country === countryCode.toUpperCase() : matches;
    });

    if (match) return match;

    // Try alternative names
    match = channels.find(ch => {
      const altMatch = ch.alt_names?.some(alt => alt.toLowerCase() === normalizedName);
      return countryCode ? altMatch && ch.country === countryCode.toUpperCase() : altMatch;
    });

    if (match) return match;

    // Try partial match (contains)
    match = channels.find(ch => {
      const nameMatch = ch.name.toLowerCase().includes(normalizedName) || 
                       normalizedName.includes(ch.name.toLowerCase());
      return countryCode ? nameMatch && ch.country === countryCode.toUpperCase() : nameMatch;
    });

    return match || null;
  }

  /**
   * Find logos for a channel ID
   * @param {string} channelId - IPTV-org channel ID
   * @param {Object} options - Logo preferences
   * @returns {Promise<Array>}
   */
  async findLogosForChannel(channelId, options = {}) {
    const logos = await this.fetchLogos();
    if (!logos || logos.length === 0) return [];

    const channelLogos = logos.filter(logo => logo.channel === channelId);

    // Apply preferences
    const { preferSVG = true, preferHorizontal = true, minWidth = 0 } = options;

    let filtered = channelLogos;

    // Filter by minimum width
    if (minWidth > 0) {
      filtered = filtered.filter(logo => logo.width >= minWidth);
    }

    // Sort by preferences
    filtered.sort((a, b) => {
      // Prefer SVG
      if (preferSVG) {
        if (a.format === 'SVG' && b.format !== 'SVG') return -1;
        if (a.format !== 'SVG' && b.format === 'SVG') return 1;
      }

      // Prefer horizontal
      if (preferHorizontal) {
        const aHorizontal = a.tags?.includes('horizontal');
        const bHorizontal = b.tags?.includes('horizontal');
        if (aHorizontal && !bHorizontal) return -1;
        if (!aHorizontal && bHorizontal) return 1;
      }

      // Prefer larger logos
      return b.width - a.width;
    });

    return filtered;
  }

  /**
   * Get best logo for a channel
   * @param {string} channelId - IPTV-org channel ID
   * @returns {Promise<string|null>}
   */
  async getBestLogoUrl(channelId) {
    const logos = await this.findLogosForChannel(channelId, {
      preferSVG: true,
      preferHorizontal: true,
      minWidth: 200,
    });

    return logos.length > 0 ? logos[0].url : null;
  }

  /**
   * Find streams for a channel ID
   * @param {string} channelId - IPTV-org channel ID
   * @returns {Promise<Array>}
   */
  async findStreamsForChannel(channelId) {
    const streams = await this.fetchStreams();
    if (!streams || streams.length === 0) return [];

    return streams.filter(stream => stream.channel === channelId);
  }

  /**
   * Get best stream for a channel
   * @param {string} channelId - IPTV-org channel ID
   * @returns {Promise<Object|null>}
   */
  async getBestStream(channelId) {
    const streams = await this.findStreamsForChannel(channelId);
    if (streams.length === 0) return null;

    // Sort by quality (prefer higher quality)
    const qualityOrder = ['2160p', '1080p', '720p', '576p', '480p', '360p', '240p'];
    
    streams.sort((a, b) => {
      const aIndex = qualityOrder.indexOf(a.quality);
      const bIndex = qualityOrder.indexOf(b.quality);
      
      if (aIndex === -1 && bIndex === -1) return 0;
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      
      return aIndex - bIndex;
    });

    return streams[0];
  }

  /**
   * Get channel metadata (network, owners, etc.)
   * @param {string} channelId - IPTV-org channel ID
   * @returns {Promise<Object|null>}
   */
  async getChannelMetadata(channelId) {
    const channels = await this.fetchChannels();
    if (!channels || channels.length === 0) return null;

    return channels.find(ch => ch.id === channelId) || null;
  }

  /**
   * Clear cache (useful for testing or forcing refresh)
   */
  clearCache() {
    this.cache = {
      channels: null,
      logos: null,
      streams: null,
      countries: null,
      categories: null,
      regions: null,
    };
    this.cacheTimestamps = {};
  }
}

// Export singleton instance
export const iptvOrgApi = new IPTVOrgAPI();

// Export class for testing
export default IPTVOrgAPI;

