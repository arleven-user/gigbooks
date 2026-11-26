export type Role = "fan" | "organizer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Tier {
  id: string;
  name: string;
  price: number;
  rows: number;
  perRow: number;
}

export type EventStatus = "live" | "draft";

export interface EventItem {
  id: string;
  organizerId: string;
  organizerName: string;
  title: string;
  artist: string;
  category: string;
  city: string;
  venue: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  poster: number; // index into POSTERS (used when there's no image)
  imageUrl?: string;
  language?: string;
  ageLimit?: string;
  durationMins?: number;
  description: string;
  status: EventStatus;
  tiers: Tier[];
  booked: string[]; // seat ids that are sold
  createdAt: number;
}

/** Fields an organizer edits in the event form. */
export type EventInput = Pick<
  EventItem,
  "title" | "artist" | "category" | "city" | "venue" | "date" | "time" | "poster" | "description" | "status" | "tiers"
> & { imageUrl: string; language: string; ageLimit: string; durationMins: number };

export interface Seat {
  id: string; // `${tierId}:${label}`
  label: string; // e.g. "C12"
  row: string;
  num: number;
  tierId: string;
  tierName: string;
  price: number;
}

export type PayMethod = "upi" | "card" | "wallet";

export interface BookedSeat {
  id: string;
  label: string;
  tier: string;
  price: number;
}

/** Copy of the event's key details saved with each booking (survives later edits). */
export type EventSnapshot = Pick<EventItem, "id" | "title" | "artist" | "venue" | "city" | "date" | "time" | "poster">;

export type BookingStatus = "confirmed" | "cancelled";

export type DeliveryStatus = "pending" | "sent" | "failed" | "skipped" | "not_configured";
export type DeliveryChannel = "email" | "whatsapp";

export interface DeliveryState {
  status: DeliveryStatus;
  at?: number;
  to?: string;
}

export interface Booking {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  seats: BookedSeat[];
  subtotal: number;
  fee: number;
  total: number;
  method: PayMethod;
  status: BookingStatus;
  refundAmount?: number;
  cancelledAt?: number;
  checkedInAt?: number;
  whatsappOptIn?: boolean;
  delivery?: Partial<Record<DeliveryChannel, DeliveryState>>;
  event: EventSnapshot;
  createdAt: number;
}

export interface CheckinResult extends Booking {
  alreadyCheckedIn: boolean;
}

/** Organizer's view of their own event, with online booking stats from the server. */
export interface OrganizerEvent extends EventItem {
  bookingsCount: number;
  onlineRevenue: number;
  checkedInCount: number;
}

export interface PendingOrder {
  eventId: string;
  seats: string[];
  holdUntil: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}
