export interface StudioLocation {
  address: string;
  city: string;
  state: string;
}

export interface Studio {
  _id: string;
  name: string;
  category: string;
  hourlyRate: number;
  featuredImage: string;
  location: StudioLocation;
  rating: number;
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
  location: StudioLocation;
  rating: number;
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

export interface Booking {
  _id: string;
  studioId: string;
  studioTitle: string;
  userEmail: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}
