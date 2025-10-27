import prisma from './prisma';

// Default weights if config doesn't exist
export const DEFAULT_CONFIG = {
  downloadWeight: 3.0,
  bookmarkWeight: 1.5,
  completionWeight: 2.0,
  revisitWeight: 1.0,
  viewWeight: 0.5,
  tierMultipliers: {
    'A Student': 1.5,
    'B Student': 1.0,
    'Free': 0.5
  }
};

// Cache the config to avoid repeated DB queries
let cachedConfig = null;
let cacheTimestamp = null;
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

/**
 * Get royalty config from DB or use defaults
 */
export async function getRoyaltyConfig() {
  try {
    // Use cached config if fresh enough
    if (cachedConfig && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_TTL)) {
      return cachedConfig;
    }
    
    // Check if the RoyaltyConfig table/model exists
    if (typeof prisma.royaltyConfig?.findFirst !== 'function') {
      console.log('RoyaltyConfig model not available, using defaults');
      return DEFAULT_CONFIG;
    }
    
    // Fetch from database
    const config = await prisma.royaltyConfig.findFirst();
    
    if (!config) {
      console.log('No royalty config found in DB, using defaults');
      return DEFAULT_CONFIG;
    }
    
    // Cache the result
    cachedConfig = {
      ...config,
      tierMultipliers: DEFAULT_CONFIG.tierMultipliers // This isn't in the DB schema, so use defaults
    };
    cacheTimestamp = Date.now();
    
    return cachedConfig;
  } catch (error) {
    console.error('Error fetching royalty config:', error);
    return DEFAULT_CONFIG;
  }
}

/**
 * Calculate royalty amount for an engagement
 * @param {string} engagementType - download, bookmark, view, completion, revisit
 * @param {string} userTier - A Student, B Student, Free
 */
export async function calculateRoyaltyAmount(engagementType, userTier) {
  const config = await getRoyaltyConfig();
  const tierMultiplier = config.tierMultipliers[userTier] || DEFAULT_CONFIG.tierMultipliers.Free;
  
  let baseAmount = 0;
  
  // Base amount by engagement type
  switch (engagementType) {
    case 'download':
      baseAmount = config.downloadWeight;
      break;
    case 'bookmark':
      baseAmount = config.bookmarkWeight;
      break;
    case 'completion':
      baseAmount = config.completionWeight;
      break;
    case 'revisit':
      baseAmount = config.revisitWeight;
      break;
    case 'view':
      baseAmount = config.viewWeight || DEFAULT_CONFIG.viewWeight;
      break;
    default:
      baseAmount = 0;
  }
  
  // Apply tier multiplier
  const royaltyAmount = baseAmount * tierMultiplier;
  
  console.log(`Calculated royalty: ${engagementType} by ${userTier} = ${royaltyAmount}`);
  return royaltyAmount;
}
