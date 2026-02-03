import type { BadgeDefinition, DifficultyLevel } from '../types';

// ===========================================
// APP CONSTANTS
// ===========================================

export const APP_NAME = 'RaftUp';
export const APP_VERSION = '0.1.0';
export const PLATFORM_FEE_PERCENT = 5;
export const DEFAULT_CURRENCY = 'INR';

// ===========================================
// DIFFICULTY LEVELS
// ===========================================

export const DIFFICULTY_LEVELS: Record<DifficultyLevel, {
  label: string;
  color: string;
  description: string;
}> = {
  'I': {
    label: 'Class I - Easy',
    color: '#40916C',
    description: 'Easy, moving water with small waves. Few obstructions.'
  },
  'II': {
    label: 'Class II - Novice',
    color: '#40916C',
    description: 'Straightforward rapids with wide, clear channels. Some maneuvering required.'
  },
  'III': {
    label: 'Class III - Intermediate',
    color: '#FFB627',
    description: 'Rapids with moderate, irregular waves. Strong eddies and currents.'
  },
  'IV': {
    label: 'Class IV - Advanced',
    color: '#FF6B35',
    description: 'Intense, powerful rapids requiring precise boat handling. Risk of injury.'
  },
  'V': {
    label: 'Class V - Expert',
    color: '#E63946',
    description: 'Extremely long, obstructed, or violent rapids. Serious risk to life.'
  },
  'V+': {
    label: 'Class V+ - Extreme',
    color: '#9D0208',
    description: 'Nearly impossible and very dangerous. For experts only.'
  }
};

// ===========================================
// INDIAN RIVERS (Seed Data)
// ===========================================

export const INDIAN_RIVERS = [
  {
    name: 'Ganga',
    state: 'Uttarakhand',
    sections: [
      { name: 'Shivpuri-Rishikesh', difficulty: 'III' as DifficultyLevel, distanceKm: 16 },
      { name: 'Marine Drive-Rishikesh', difficulty: 'III' as DifficultyLevel, distanceKm: 26 },
      { name: 'Kaudiyala-Rishikesh', difficulty: 'IV' as DifficultyLevel, distanceKm: 35 },
      { name: 'Brahmpuri-Rishikesh', difficulty: 'II' as DifficultyLevel, distanceKm: 9 }
    ]
  },
  {
    name: 'Beas',
    state: 'Himachal Pradesh',
    sections: [
      { name: 'Pirdi-Jhiri', difficulty: 'II' as DifficultyLevel, distanceKm: 14 },
      { name: 'Bhuntar-Bajaura', difficulty: 'III' as DifficultyLevel, distanceKm: 18 }
    ]
  },
  {
    name: 'Teesta',
    state: 'Sikkim',
    sections: [
      { name: 'Melli-Teesta Bazaar', difficulty: 'IV' as DifficultyLevel, distanceKm: 28 }
    ]
  },
  {
    name: 'Zanskar',
    state: 'Ladakh',
    sections: [
      { name: 'Padum-Nimmu', difficulty: 'IV' as DifficultyLevel, distanceKm: 105 }
    ]
  },
  {
    name: 'Kundalika',
    state: 'Maharashtra',
    sections: [
      { name: 'Kolad Section', difficulty: 'II' as DifficultyLevel, distanceKm: 12 }
    ]
  },
  {
    name: 'Barapole',
    state: 'Karnataka',
    sections: [
      { name: 'Coorg Section', difficulty: 'III' as DifficultyLevel, distanceKm: 8 }
    ]
  },
  {
    name: 'Tons',
    state: 'Uttarakhand',
    sections: [
      { name: 'Mori-Tiuni', difficulty: 'IV' as DifficultyLevel, distanceKm: 25 }
    ]
  },
  {
    name: 'Alaknanda',
    state: 'Uttarakhand',
    sections: [
      { name: 'Rudraprayag-Srinagar', difficulty: 'III' as DifficultyLevel, distanceKm: 35 }
    ]
  }
];

// ===========================================
// BADGES
// ===========================================

export const BADGES: BadgeDefinition[] = [
  // Participation
  {
    type: 'first_splash',
    name: 'First Splash',
    description: 'Complete your first rafting event',
    icon: '💦',
    category: 'participation',
    criteria: 'events_completed >= 1'
  },
  {
    type: 'river_rat',
    name: 'River Rat',
    description: 'Complete 10 rafting events',
    icon: '🐀',
    category: 'participation',
    criteria: 'events_completed >= 10'
  },
  {
    type: 'century_club',
    name: 'Century Club',
    description: 'Log 100 km on rivers',
    icon: '💯',
    category: 'participation',
    criteria: 'total_km >= 100'
  },
  {
    type: 'veteran',
    name: 'Veteran Rafter',
    description: 'Complete 50 rafting events',
    icon: '🎖️',
    category: 'participation',
    criteria: 'events_completed >= 50'
  },

  // Skill
  {
    type: 'class_3_cleared',
    name: 'Class III Cleared',
    description: 'Complete a Class III rapid',
    icon: '🌊',
    category: 'skill',
    criteria: 'max_difficulty >= III'
  },
  {
    type: 'class_4_cleared',
    name: 'Class IV Warrior',
    description: 'Complete a Class IV rapid',
    icon: '⚡',
    category: 'skill',
    criteria: 'max_difficulty >= IV'
  },
  {
    type: 'class_5_conqueror',
    name: 'Class V Conqueror',
    description: 'Complete a Class V rapid',
    icon: '🏆',
    category: 'skill',
    criteria: 'max_difficulty >= V'
  },
  {
    type: 'first_flip',
    name: 'First Flip',
    description: 'Survive your first capsize',
    icon: '🔄',
    category: 'skill',
    criteria: 'manual_award'
  },
  {
    type: 'multi_day_master',
    name: 'Multi-Day Master',
    description: 'Complete a 3+ day expedition',
    icon: '🏕️',
    category: 'skill',
    criteria: 'multi_day_trip_completed'
  },

  // Rivers
  {
    type: 'ganga_explorer',
    name: 'Ganga Explorer',
    description: 'Raft all Rishikesh sections',
    icon: '🕉️',
    category: 'rivers',
    criteria: 'ganga_sections_completed >= 4'
  },
  {
    type: 'himalayan_rafter',
    name: 'Himalayan Rafter',
    description: 'Raft 5 different Himalayan rivers',
    icon: '🏔️',
    category: 'rivers',
    criteria: 'himalayan_rivers >= 5'
  },
  {
    type: 'south_explorer',
    name: 'South Explorer',
    description: 'Raft rivers in South India',
    icon: '🌴',
    category: 'rivers',
    criteria: 'south_rivers >= 2'
  },

  // Safety
  {
    type: 'safety_first',
    name: 'Safety First',
    description: 'Report 5 verified hazards',
    icon: '🛡️',
    category: 'safety',
    criteria: 'hazards_reported >= 5'
  },
  {
    type: 'weather_watcher',
    name: 'Weather Watcher',
    description: 'Check conditions before 20 events',
    icon: '🌤️',
    category: 'safety',
    criteria: 'pre_trip_checks >= 20'
  },
  {
    type: 'first_responder',
    name: 'First Responder',
    description: 'Complete swift water rescue training',
    icon: '🚑',
    category: 'safety',
    criteria: 'manual_award'
  },

  // Community
  {
    type: 'storyteller',
    name: 'Storyteller',
    description: 'Share 50 trip photos',
    icon: '📸',
    category: 'community',
    criteria: 'photos_shared >= 50'
  },
  {
    type: 'mentor',
    name: 'Mentor',
    description: 'Invite 10 new members who complete events',
    icon: '🎓',
    category: 'community',
    criteria: 'successful_referrals >= 10'
  },
  {
    type: 'reliable_rafter',
    name: 'Reliable Rafter',
    description: 'Zero no-shows in 15+ events',
    icon: '⭐',
    category: 'community',
    criteria: 'events_completed >= 15 AND no_shows = 0'
  },
  {
    type: 'pool_organizer',
    name: 'Pool Organizer',
    description: 'Successfully organize 10 payment pools',
    icon: '💰',
    category: 'community',
    criteria: 'pools_completed >= 10'
  }
];

// ===========================================
// SAFETY CONSTANTS
// ===========================================

export const SAFETY_BUFFER_MINUTES = 120; // 2 hours after expected end
export const ALERT_LEVEL_1_DELAY_MINUTES = 0; // Immediate SMS to organizer
export const ALERT_LEVEL_2_DELAY_MINUTES = 30; // SMS to emergency contacts
export const ALERT_LEVEL_3_DELAY_MINUTES = 60; // Alert all participants

export const WATER_SAFETY_THRESHOLDS = {
  safe: { maxCumecs: 1500, color: '#40916C' },
  moderate: { maxCumecs: 2500, color: '#FFB627' },
  dangerous: { maxCumecs: 4000, color: '#FF6B35' },
  extreme: { maxCumecs: Infinity, color: '#E63946' }
};

// ===========================================
// PAYMENT CONSTANTS
// ===========================================

export const MIN_POOL_AMOUNT = 100; // ₹100 minimum contribution
export const MAX_POOL_AMOUNT = 100000; // ₹1,00,000 maximum pool
export const ESCROW_RELEASE_BUFFER_HOURS = 2; // Release 2 hours before event
export const AUTO_REFUND_DEADLINE_HOURS = 48; // 48 hours before event

// ===========================================
// UI CONSTANTS
// ===========================================

export const COLORS = {
  primary: '#0077B6',
  primaryDark: '#005A8C',
  secondary: '#FF6B35',
  accent: '#FFB627',
  success: '#40916C',
  warning: '#F4A261',
  error: '#E63946',
  
  // Neutrals
  text: '#1B263B',
  textSecondary: '#6C757D',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  border: '#DEE2E6',
  
  // River difficulty
  classI: '#40916C',
  classII: '#40916C',
  classIII: '#FFB627',
  classIV: '#FF6B35',
  classV: '#E63946',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};
