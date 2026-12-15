export interface Studio {
  _id: string;
  title: string;
  category: string;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  image: string;
  amenities: string[];
  overview: string;
  rating: number;
  ownerEmail: string;
  ownerName: string;
  createdAt: string;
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
