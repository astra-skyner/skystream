/**
 * Channel Enrichment Service
 * Combines TV Garden channel data with IPTV-org metadata
 * to provide enhanced channel information
 */

import { iptvOrgApi } from './iptvOrgApi';

/**
 * Extract country code from TV Garden country name
 * @param {string} countryName - Full country name (e.g., "United States")
 * @returns {string|null} - Two-letter country code (e.g., "US")
 */
const getCountryCode = (countryName) => {
  if (!countryName) return null;

  const countryMap = {
    'United States': 'US',
    'United Kingdom': 'UK',
    'Canada': 'CA',
    'Australia': 'AU',
    'India': 'IN',
    'South Africa': 'ZA',
    'France': 'FR',
    'Germany': 'DE',
    'Spain': 'ES',
    'Italy': 'IT',
    'Japan': 'JP',
    'Brazil': 'BR',
    'Mexico': 'MX',
    'Argentina': 'AR',
    'China': 'CN',
    'South Korea': 'KR',
    // Add more as needed
  };

  return countryMap[countryName] || null;
};

/**
 * Enrich a single TV Garden channel with IPTV-org data
 * @param {Object} tvGardenChannel - Channel from TV Garden API
 * @returns {Promise<Object>} - Enriched channel object
 */
export const enrichChannel = async (tvGardenChannel) => {
  try {
    const { name, country } = tvGardenChannel;
    const countryCode = getCountryCode(country);

    // Find matching IPTV-org channel
    const iptvChannel = await iptvOrgApi.findChannelByName(name, countryCode);

    if (!iptvChannel) {
      // No match found, return original channel
      return {
        ...tvGardenChannel,
        enriched: false,
      };
    }

    // Get logo if TV Garden logo is missing
    let logoUrl = tvGardenChannel.logo;
    if (!logoUrl) {
      logoUrl = await iptvOrgApi.getBestLogoUrl(iptvChannel.id);
    }

    // Get stream metadata
    const bestStream = await iptvOrgApi.getBestStream(iptvChannel.id);

    // Combine data
    return {
      ...tvGardenChannel,
      logo: logoUrl || tvGardenChannel.logo,
      iptvOrgId: iptvChannel.id,
      network: iptvChannel.network,
      owners: iptvChannel.owners || [],
      isNSFW: iptvChannel.is_nsfw || false,
      website: iptvChannel.website,
      launched: iptvChannel.launched,
      closed: iptvChannel.closed,
      altNames: iptvChannel.alt_names || [],
      streamQuality: bestStream?.quality || null,
      streamReferrer: bestStream?.referrer || null,
      streamUserAgent: bestStream?.user_agent || null,
      enriched: true,
    };
  } catch (error) {
    console.error('Error enriching channel:', error);
    return {
      ...tvGardenChannel,
      enriched: false,
    };
  }
};

/**
 * Enrich multiple channels in batch
 * @param {Array} tvGardenChannels - Array of TV Garden channels
 * @param {Object} options - Enrichment options
 * @returns {Promise<Array>} - Array of enriched channels
 */
export const enrichChannels = async (tvGardenChannels, options = {}) => {
  const {
    filterNSFW = false,
    filterClosed = true,
    batchSize = 10,
  } = options;

  try {
    // Process in batches to avoid overwhelming the browser
    const enrichedChannels = [];
    
    for (let i = 0; i < tvGardenChannels.length; i += batchSize) {
      const batch = tvGardenChannels.slice(i, i + batchSize);
      const enrichedBatch = await Promise.all(
        batch.map(channel => enrichChannel(channel))
      );
      enrichedChannels.push(...enrichedBatch);
    }

    // Apply filters
    let filtered = enrichedChannels;

    if (filterNSFW) {
      filtered = filtered.filter(ch => !ch.isNSFW);
    }

    if (filterClosed) {
      filtered = filtered.filter(ch => !ch.closed);
    }

    return filtered;
  } catch (error) {
    console.error('Error enriching channels:', error);
    return tvGardenChannels;
  }
};

/**
 * Get quality badge text from stream quality
 * @param {string|null} quality - Stream quality (e.g., "1080p", "720p")
 * @returns {string|null} - Badge text (e.g., "HD", "FHD")
 */
export const getQualityBadge = (quality) => {
  if (!quality) return null;

  const qualityMap = {
    '2160p': '4K',
    '1080p': 'FHD',
    '720p': 'HD',
    '576p': 'SD',
    '480p': 'SD',
    '360p': 'SD',
    '240p': 'SD',
  };

  return qualityMap[quality] || quality;
};

/**
 * Get network display name
 * @param {string|null} network - Network name
 * @param {Array} owners - Array of owner names
 * @returns {string|null} - Display name for network badge
 */
export const getNetworkDisplayName = (network, owners = []) => {
  if (network) return network;
  if (owners && owners.length > 0) return owners[0];
  return null;
};

/**
 * Check if channel is from a priority network (for trending)
 * @param {Object} channel - Enriched channel object
 * @returns {boolean}
 */
export const isPriorityNetwork = (channel) => {
  const priorityNetworks = [
    'disney',
    'bbc',
    'cnn',
    'espn',
    'fox',
    'nbc',
    'abc',
    'cbs',
    'hbo',
    'mtv',
    'discovery',
    'national geographic',
    'cartoon network',
    'nickelodeon',
    'sky',
    'eurosport',
    'al jazeera',
  ];

  const priorityOwners = [
    'disney',
    'bbc',
    'warner',
    'nbcuniversal',
    'paramount',
    'discovery',
    'viacom',
  ];

  const network = (channel.network || '').toLowerCase();
  const owners = (channel.owners || []).map(o => o.toLowerCase());
  const name = (channel.name || '').toLowerCase();

  // Check network
  if (priorityNetworks.some(pn => network.includes(pn))) {
    return true;
  }

  // Check owners
  if (owners.some(owner => priorityOwners.some(po => owner.includes(po)))) {
    return true;
  }

  // Check channel name
  if (priorityNetworks.some(pn => name.includes(pn))) {
    return true;
  }

  return false;
};

/**
 * Sort channels by priority (for trending section)
 * @param {Array} channels - Array of enriched channels
 * @returns {Array} - Sorted channels with priority channels first
 */
export const sortByPriority = (channels) => {
  return [...channels].sort((a, b) => {
    const aPriority = isPriorityNetwork(a);
    const bPriority = isPriorityNetwork(b);

    if (aPriority && !bPriority) return -1;
    if (!aPriority && bPriority) return 1;

    // If both priority or both not priority, maintain original order
    return 0;
  });
};

/**
 * Get channels by network
 * @param {Array} channels - Array of enriched channels
 * @param {string} networkName - Network name to filter by
 * @returns {Array} - Filtered channels
 */
export const getChannelsByNetwork = (channels, networkName) => {
  const normalized = networkName.toLowerCase();
  
  return channels.filter(ch => {
    const network = (ch.network || '').toLowerCase();
    const owners = (ch.owners || []).map(o => o.toLowerCase());
    
    return network.includes(normalized) || 
           owners.some(owner => owner.includes(normalized));
  });
};

/**
 * Get all unique networks from channels
 * @param {Array} channels - Array of enriched channels
 * @returns {Array} - Array of unique network names
 */
export const getUniqueNetworks = (channels) => {
  const networks = new Set();

  channels.forEach(ch => {
    if (ch.network) {
      networks.add(ch.network);
    }
    if (ch.owners && ch.owners.length > 0) {
      ch.owners.forEach(owner => networks.add(owner));
    }
  });

  return Array.from(networks).sort();
};

