// ACORD 25 Certificate of Liability Insurance — field coordinates
// Page size: 612 x 792 pt (US Letter)
// pdf-lib uses bottom-left origin (0,0 = bottom-left corner)

// Entity names
export const ENTITIES = [
  'AOV',
  'big-10m',
  'BSM',
  'DualCoast',
  'FCT',
  'Golden-Gears',
  'GSC',
  'NFD',
  'SAFF',
  'SPARTAN',
  'SRV',
  'TSCS',
  'X-Pipe',
  '312-Mechanical',
  'SABM',
  'Safeguard',
  'Freightlined-corp',
  'Coolbridgesystems',
  'Appliances-IN-VA',
  'XP-National',
];

// Default coordinates (shared baseline — entities start with these)
const DEFAULT_COORDS = {
  date: {
    x: 525,
    y: 747,
    fontSize: 8,
    clear: { x: 524, y: 743, width: 57, height: 10 },
  },

  description: {
    x: 20,
    y: 205,
    fontSize: 6,
    lineHeight: 8.5,
    maxWidth: 410,
    clear: { x: 18, y: 152, width: 502, height: 65 },
  },

  certificateHolder: {
    x: 74,
    y: 95,
    fontSize: 8,
    lineHeight: 10,
    maxWidth: 250,
    clear: { x: 24, y: 58, width: 268, height: 55 },
  },

  insuranceA: {
    addlInsd:   { x: 179, y: 442, fontSize: 8, clear: { x: 174, y: 440, width: 13, height: 12 } },
    subrWvd:    { x: 199, y: 442, fontSize: 8, clear: { x: 193, y: 440, width: 13, height: 12 } },
    policyEff:  { x: 333, y: 444, fontSize: 8, clear: { x: 331, y: 442, width: 39, height: 12 } },
    policyExp:  { x: 380, y: 444, fontSize: 8, clear: { x: 378, y: 442, width: 39, height: 12 } },
  },

  insuranceC: {
    addlInsd:   { x: 179, y: 370, fontSize: 8, clear: { x: 174, y: 368, width: 13, height: 12 } },
    subrWvd:    { x: 199, y: 370, fontSize: 8, clear: { x: 193, y: 368, width: 13, height: 12 } },
    policyEff:  { x: 333, y: 372, fontSize: 8, clear: { x: 331, y: 370, width: 39, height: 12 } },
    policyExp:  { x: 380, y: 372, fontSize: 8, clear: { x: 378, y: 370, width: 39, height: 12 } },
  },

  insuranceB: {
    addlInsd:   { x: 179, y: 330, fontSize: 8, clear: { x: 174, y: 328, width: 13, height: 12 } },
    subrWvd:    { x: 199, y: 330, fontSize: 8, clear: { x: 193, y: 328, width: 13, height: 12 } },
    policyEff:  { x: 333, y: 325, fontSize: 8, clear: { x: 331, y: 323, width: 39, height: 12 } },
    policyExp:  { x: 380, y: 325, fontSize: 8, clear: { x: 378, y: 323, width: 39, height: 12 } },
  },

  insuranceD: {
    addlInsd:   { x: 179, y: 275, fontSize: 8, clear: { x: 174, y: 279, width: 13, height: 12 } },
    subrWvd:    { x: 199, y: 275, fontSize: 8, clear: { x: 193, y: 275, width: 13, height: 12 } },
    policyEff:  { x: 333, y: 283, fontSize: 8, clear: { x: 331, y: 281, width: 39, height: 12 } },
    policyExp:  { x: 380, y: 283, fontSize: 8, clear: { x: 378, y: 281, width: 39, height: 12 } },
  },

  insuranceE: {
    addlInsd:   { x: 179, y: 240, fontSize: 8, clear: { x: 174, y: 238, width: 13, height: 12 } },
    subrWvd:    { x: 199, y: 240, fontSize: 8, clear: { x: 193, y: 238, width: 13, height: 12 } },
    policyEff:  { x: 333, y: 240, fontSize: 8, clear: { x: 331, y: 238, width: 39, height: 12 } },
    policyExp:  { x: 380, y: 240, fontSize: 8, clear: { x: 378, y: 238, width: 39, height: 12 } },
  },
};

// Per-entity coordinate overrides
// Each entity starts as a deep clone of DEFAULT_COORDS.
// When you calibrate an entity, add its overrides here.
// Only include fields that differ from DEFAULT_COORDS; deepMerge fills in the rest.
const ENTITY_OVERRIDES = {
  'NFD': {
    date: {
      x: 525, y: 747, fontSize: 8,
      clear: { x: 524, y: 743, width: 57, height: 10 },
    },
    description: {
      x: 20, y: 205, fontSize: 6, lineHeight: 8.5, maxWidth: 410,
      clear: { x: 18, y: 152, width: 502, height: 65 },
    },
    certificateHolder: {
      x: 74, y: 95, fontSize: 8, lineHeight: 10, maxWidth: 250,
      clear: { x: 24, y: 58, width: 268, height: 55 },
    },
    insuranceA: {
      addlInsd:  { x: 179, y: 442, fontSize: 8, clear: { x: 174, y: 440, width: 13, height: 12 } },
      subrWvd:   { x: 199, y: 442, fontSize: 8, clear: { x: 193, y: 440, width: 13, height: 12 } },
      policyEff: { x: 333, y: 444, fontSize: 8, clear: { x: 331, y: 442, width: 39, height: 12 } },
      policyExp: { x: 380, y: 444, fontSize: 8, clear: { x: 378, y: 442, width: 39, height: 12 } },
    },
    insuranceC: {
      addlInsd:  { x: 179, y: 370, fontSize: 8, clear: { x: 174, y: 368, width: 13, height: 12 } },
      subrWvd:   { x: 199, y: 370, fontSize: 8, clear: { x: 193, y: 368, width: 13, height: 12 } },
      policyEff: { x: 333, y: 372, fontSize: 8, clear: { x: 331, y: 370, width: 39, height: 12 } },
      policyExp: { x: 380, y: 372, fontSize: 8, clear: { x: 378, y: 370, width: 39, height: 12 } },
    },
    insuranceB: {
      addlInsd:  { x: 179, y: 330, fontSize: 8, clear: { x: 174, y: 328, width: 13, height: 12 } },
      subrWvd:   { x: 199, y: 330, fontSize: 8, clear: { x: 193, y: 328, width: 13, height: 12 } },
      policyEff: { x: 333, y: 325, fontSize: 8, clear: { x: 331, y: 323, width: 39, height: 12 } },
      policyExp: { x: 380, y: 325, fontSize: 8, clear: { x: 378, y: 323, width: 39, height: 12 } },
    },
    insuranceD: {
      addlInsd:  { x: 179, y: 275, fontSize: 8, clear: { x: 174, y: 279, width: 13, height: 12 } },
      subrWvd:   { x: 199, y: 275, fontSize: 8, clear: { x: 193, y: 275, width: 13, height: 12 } },
      policyEff: { x: 333, y: 283, fontSize: 8, clear: { x: 331, y: 281, width: 39, height: 12 } },
      policyExp: { x: 380, y: 283, fontSize: 8, clear: { x: 378, y: 281, width: 39, height: 12 } },
    },
    insuranceE: {
      addlInsd:  { x: 179, y: 240, fontSize: 8, clear: { x: 174, y: 238, width: 13, height: 12 } },
      subrWvd:   { x: 199, y: 240, fontSize: 8, clear: { x: 193, y: 238, width: 13, height: 12 } },
      policyEff: { x: 333, y: 240, fontSize: 8, clear: { x: 331, y: 238, width: 39, height: 12 } },
      policyExp: { x: 380, y: 240, fontSize: 8, clear: { x: 378, y: 238, width: 39, height: 12 } },
    },
  },
};

/**
 * Get coordinates for a given entity.
 * Falls back to DEFAULT_COORDS if no entity-specific config exists.
 */
export function getEntityCoords(entity) {
  if (!entity || !ENTITY_OVERRIDES[entity]) {
    return structuredClone(DEFAULT_COORDS);
  }
  // Deep merge: start with defaults, apply overrides
  const base = structuredClone(DEFAULT_COORDS);
  const overrides = ENTITY_OVERRIDES[entity];
  return deepMerge(base, overrides);
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

export default DEFAULT_COORDS;
