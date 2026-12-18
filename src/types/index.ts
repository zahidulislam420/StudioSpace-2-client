export interface StudioLocation {
  address: string;
  city: string;
  state: string;
}

export interface Studio {
  _id: string;
  name?: string;
  title?: string;
  category: string;
  hourlyRate: number;
  featuredImage?: string;
  image?: string;
  location: StudioLocation | string;
  rating?: number;
}

export interface StudioHost {
  name: string;
  image?: string | null;
  memberSince?: string;
}

export interface StudioReview {
  _id?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface StudioDetails {
  _id: string;
  name?: string;
  title?: string;
  category: string;
  hourlyRate: number;
  image?: string;
  featuredImage?: string;
  gallery?: string[];
  location: StudioLocation | string;
  rating?: number;
  reviewCount?: number;
  overview?: string;
  amenities?: string[];
  maxCapacity?: number;
  securityDeposit?: number;
  ownerEmail?: string;
  host?: StudioHost;
  reviews?: StudioReview[];
}

export interface StudiosResponse {
  success: boolean;
  total: number;
  page: number;
  studios: Studio[];
}

export interface StudioDetailsResponse {
  success: boolean;
  studio: StudioDetails;
}

export interface StudioListing {
  _id: string;
  title?: string;
  name?: string;
  category: string;
  hourlyRate: number;
  securityDeposit?: number;
  maxCapacity?: number;
  location: string | StudioLocation;
  image?: string;
  featuredImage?: string;
  gallery?: string[];
  amenities?: string[];
  overview?: string;
  rating?: number;
  createdAt?: string;
  ownerEmail?: string;
}

export interface StudioListingsResponse {
  success: boolean;
  studios: StudioListing[];
}

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface Booking {
  _id: string;
  studioId: string;
  studioTitle: string;
  studioImage: string;
  studioOwnerEmail: string;
  userEmail: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  hourlyRate: number;
  rentalTotal: number;
  securityDeposit: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}
