import type { DifficultyLevel, GeoPoint, WaterLevel } from '../types';
import { DIFFICULTY_LEVELS, WATER_SAFETY_THRESHOLDS } from '../constants';

// ===========================================
// DATE UTILITIES
// ===========================================

export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const formatTime = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (date: Date | string): string => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

export const formatRelativeTime = (date: Date | string): string => {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
};

export const isUpcoming = (date: Date | string): boolean => {
  return new Date(date) > new Date();
};

export const isPast = (date: Date | string): boolean => {
  return new Date(date) < new Date();
};

export const getDaysUntil = (date: Date | string): number => {
  const d = new Date(date);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
};

// ===========================================
// CURRENCY UTILITIES
// ===========================================

export const formatCurrency = (amount: number, currency = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num);
};

export const calculatePlatformFee = (amount: number, feePercent = 5): number => {
  return Math.round(amount * (feePercent / 100));
};

export const calculateOrganizerPayout = (amount: number, feePercent = 5): number => {
  return amount - calculatePlatformFee(amount, feePercent);
};

// ===========================================
// GEO UTILITIES
// ===========================================

export const calculateDistance = (point1: GeoPoint, point2: GeoPoint): number => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(point2.latitude - point1.latitude);
  const dLon = toRad(point2.longitude - point1.longitude);
  const lat1 = toRad(point1.latitude);
  const lat2 = toRad(point2.latitude);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.sin(dLon / 2) * Math.sin(dLon / 2) * 
            Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // Distance in km
};

const toRad = (deg: number): number => deg * (Math.PI / 180);

export const formatDistance = (km: number): string => {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
};

// ===========================================
// DIFFICULTY UTILITIES
// ===========================================

export const getDifficultyInfo = (level: DifficultyLevel) => {
  return DIFFICULTY_LEVELS[level];
};

export const getDifficultyColor = (level: DifficultyLevel): string => {
  return DIFFICULTY_LEVELS[level]?.color || '#666';
};

export const compareDifficulty = (a: DifficultyLevel, b: DifficultyLevel): number => {
  const order: DifficultyLevel[] = ['I', 'II', 'III', 'IV', 'V', 'V+'];
  return order.indexOf(a) - order.indexOf(b);
};

// ===========================================
// SAFETY UTILITIES
// ===========================================

export const getWaterSafetyLevel = (flowRate: number): WaterLevel['safetyLevel'] => {
  if (flowRate <= WATER_SAFETY_THRESHOLDS.safe.maxCumecs) return 'safe';
  if (flowRate <= WATER_SAFETY_THRESHOLDS.moderate.maxCumecs) return 'moderate';
  if (flowRate <= WATER_SAFETY_THRESHOLDS.dangerous.maxCumecs) return 'dangerous';
  return 'extreme';
};

export const getWaterSafetyColor = (level: WaterLevel['safetyLevel']): string => {
  const colors = {
    safe: '#40916C',
    moderate: '#FFB627',
    dangerous: '#FF6B35',
    extreme: '#E63946'
  };
  return colors[level];
};

export const formatFlowRate = (rate: number, unit: 'cumecs' | 'cusecs' = 'cumecs'): string => {
  return `${formatNumber(rate)} ${unit}`;
};

// ===========================================
// POOL UTILITIES
// ===========================================

export const calculatePoolProgress = (collected: number, target: number): number => {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((collected / target) * 100));
};

export const calculateEqualSplit = (total: number, participants: number): number => {
  if (participants <= 0) return 0;
  return Math.ceil(total / participants);
};

export const isPoolFunded = (collected: number, target: number): boolean => {
  return collected >= target;
};

// ===========================================
// VALIDATION UTILITIES
// ===========================================

export const isValidEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  // Indian phone number format
  const re = /^[6-9]\d{9}$/;
  return re.test(phone.replace(/\D/g, ''));
};

export const isValidPAN = (pan: string): boolean => {
  const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return re.test(pan.toUpperCase());
};

export const isValidGST = (gst: string): boolean => {
  const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return re.test(gst.toUpperCase());
};

export const isValidIFSC = (ifsc: string): boolean => {
  const re = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return re.test(ifsc.toUpperCase());
};

// ===========================================
// STRING UTILITIES
// ===========================================

export const truncate = (str: string, maxLength: number): string => {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
};

export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// ===========================================
// ID UTILITIES
// ===========================================

export const generateLocalId = (): string => {
  return `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const isLocalId = (id: string): boolean => {
  return id.startsWith('local_');
};
