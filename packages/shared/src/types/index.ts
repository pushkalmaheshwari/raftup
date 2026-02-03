// ===========================================
// USER & AUTH TYPES
// ===========================================

export type UserRole = 'guest' | 'member' | 'admin';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string; // Same as user.id
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  locationCity?: string;
  locationState?: string;
  experienceLevel: ExperienceLevel;
  
  // Stats
  totalEvents: number;
  totalRiverKm: number;
  
  // Organizer fields
  organizationName?: string;
  isVerifiedOrganizer: boolean;
  razorpayAccountId?: string;
  panNumber?: string;
  gstNumber?: string;
  
  // Safety
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// EVENT TYPES
// ===========================================

export type DifficultyLevel = 'I' | 'II' | 'III' | 'IV' | 'V' | 'V+';

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface Event {
  id: string;
  organizerId: string;
  
  // Basic Info
  title: string;
  description: string;
  coverImageUrl?: string;
  galleryUrls?: string[];
  
  // Location
  riverName: string;
  riverSection?: string;
  state: string;
  putInLocation?: GeoPoint;
  takeOutLocation?: GeoPoint;
  meetingPoint?: GeoPoint;
  meetingAddress?: string;
  
  // Schedule
  startDate: Date;
  endDate: Date;
  estimatedDurationHours: number;
  
  // Difficulty
  difficultyLevel: DifficultyLevel;
  minAge: number;
  swimmingRequired: boolean;
  experienceRequired?: ExperienceLevel;
  
  // Capacity
  minParticipants: number;
  maxParticipants: number;
  currentParticipants?: number;
  
  // Pricing (INR)
  basePrice: number;
  currency: 'INR';
  earlyBirdPrice?: number;
  earlyBirdDeadline?: Date;
  
  // What's included
  equipmentProvided?: string[];
  mealsIncluded?: string[];
  whatToBring?: string[];
  
  // Status
  status: EventStatus;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface EventWithOrganizer extends Event {
  organizer: Profile;
}

// ===========================================
// BOOKING TYPES
// ===========================================

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export interface Booking {
  id: string;
  eventId: string;
  userId: string;
  
  status: BookingStatus;
  
  // Payment
  poolContributionId?: string;
  
  // Waiver
  waiverSignedAt?: Date;
  waiverSignature?: string;
  
  createdAt: Date;
}

export interface BookingWithDetails extends Booking {
  event: Event;
  user: Profile;
}

// ===========================================
// PAYMENT POOL TYPES
// ===========================================

export type PoolStatus = 'collecting' | 'funded' | 'released' | 'refunded' | 'partial_refund';

export type SplitType = 'equal' | 'custom' | 'itemized';

export type ContributionStatus = 'pending' | 'partial' | 'paid' | 'refunded';

export interface PoolItem {
  name: string;
  amount: number;
}

export interface PaymentPool {
  id: string;
  eventId: string;
  creatorId: string;
  
  name?: string;
  totalTarget: number;
  collectedAmount: number;
  
  splitType: SplitType;
  
  // Escrow
  status: PoolStatus;
  escrowReleaseDate?: Date;
  
  // Razorpay
  transferId?: string;
  releasedAt?: Date;
  
  // Deadlines
  contributionDeadline?: Date;
  autoRefundIfNotMet: boolean;
  
  createdAt: Date;
}

export interface PoolContribution {
  id: string;
  poolId: string;
  userId: string;
  
  amountAssigned: number;
  amountPaid: number;
  
  // For itemized splits
  items?: PoolItem[];
  
  status: ContributionStatus;
  
  // Razorpay
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  refundId?: string;
  
  paidAt?: Date;
  refundedAt?: Date;
}

export interface PoolWithContributions extends PaymentPool {
  contributions: (PoolContribution & { user: Profile })[];
  event: Event;
}

// ===========================================
// SAFETY TYPES
// ===========================================

export type HazardType = 'strainer' | 'rapid' | 'dam' | 'rock' | 'debris' | 'other';

export type HazardSeverity = 'low' | 'medium' | 'high';

export type HazardStatus = 'active' | 'resolved' | 'disputed';

export interface RiverHazard {
  id: string;
  reporterId: string;
  
  location: GeoPoint;
  riverName: string;
  state?: string;
  
  hazardType: HazardType;
  severity: HazardSeverity;
  description?: string;
  photoUrls?: string[];
  
  // Crowdsource validation
  confirmations: number;
  disputes: number;
  
  status: HazardStatus;
  
  reportedAt: Date;
  resolvedAt?: Date;
  
  // Offline sync
  localId?: string;
  syncedAt?: Date;
}

export interface ActiveTrip {
  id: string;
  eventId: string;
  organizerId: string;
  
  startedAt: Date;
  expectedEnd: Date;
  bufferMinutes: number;
  
  closedAt?: Date;
  
  // Alert tracking
  alertLevel: number; // 0=none, 1=organizer, 2=contacts, 3=all
  lastAlertAt?: Date;
}

export interface WaterLevel {
  riverId: string;
  riverName: string;
  section?: string;
  
  flowRate: number;
  unit: 'cumecs' | 'cusecs';
  
  safetyLevel: 'safe' | 'moderate' | 'dangerous' | 'extreme';
  
  updatedAt: Date;
}

// ===========================================
// COMMUNITY TYPES
// ===========================================

export interface Post {
  id: string;
  authorId: string;
  eventId?: string;
  
  content?: string;
  mediaUrls?: string[];
  riverName?: string;
  
  likesCount: number;
  commentsCount: number;
  
  createdAt: Date;
}

export interface PostWithAuthor extends Post {
  author: Profile;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  
  content: string;
  
  createdAt: Date;
}

export interface Follow {
  followerId: string;
  followingId: string;
  createdAt: Date;
}

// ===========================================
// BADGE & GAMIFICATION TYPES
// ===========================================

export type BadgeCategory = 'participation' | 'skill' | 'rivers' | 'safety' | 'community';

export interface BadgeDefinition {
  type: string;
  name: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  criteria: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeType: string;
  badgeName: string;
  earnedAt: Date;
}

// ===========================================
// RIVER DATA TYPES
// ===========================================

export interface RiverSection {
  id: string;
  riverName: string;
  sectionName: string;
  state: string;
  
  difficultyLevel: DifficultyLevel;
  distanceKm: number;
  
  putInLocation: GeoPoint;
  takeOutLocation: GeoPoint;
  
  // GeoJSON for map rendering
  courseGeoJson?: object;
  
  rapids?: RapidInfo[];
}

export interface RapidInfo {
  name: string;
  class: DifficultyLevel;
  location: GeoPoint;
  description?: string;
}

// ===========================================
// API RESPONSE TYPES
// ===========================================

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ===========================================
// RAZORPAY TYPES
// ===========================================

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: 'created' | 'attempted' | 'paid';
}

export interface RazorpayPayment {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayLinkedAccount {
  id: string;
  type: 'route';
  status: 'created' | 'activated' | 'under_review' | 'needs_clarification' | 'suspended';
  email: string;
  phone: string;
  legal_business_name: string;
}
