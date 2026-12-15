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

export interface StudiosResponse {
  success: boolean;
  total: number;
  page: number;
  studios: Studio[];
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
