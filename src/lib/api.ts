import type {
  AuthResponse, Booking, CheckinResult, DeliveryChannel, EventInput, EventItem, EventStatus, OrganizerEvent, PayMethod, Role, User,
} from "./types";
import type { City } from "./cities";

const BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setAuthToken = (t: string | null) => {
  token = t;
};
/** Called when the server rejects our token (expired / invalid), so the app can sign out. */
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn;
};

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function request<T>(path: string, method: Method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the GigPass server. Check that the backend is running.");
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw toApiError(res.status, data);
  return data as T;
}

function toApiError(status: number, data: { detail?: unknown } | null) {
  if (status === 401 && token) onUnauthorized?.();
  const detail = data?.detail;
  const message =
    typeof detail === "string"
      ? detail
      : Array.isArray(detail)
        ? detail.map((d: { loc?: string[]; msg: string }) => `${d.loc?.slice(1).join(".") || "field"}: ${d.msg}`).join("; ")
        : `Request failed (${status})`;
  return new ApiError(status, message);
}

/** Download a file from an authenticated endpoint and save it with the given name. */
async function download(path: string, filename: string) {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch {
    throw new ApiError(0, "Can't reach the GigPass server. Check your connection.");
  }
  if (!res.ok) throw toApiError(res.status, await res.json().catch(() => null));
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const enc = encodeURIComponent;

export type EventSort = "date" | "low" | "high" | "popular";

export interface EventFilters {
  q?: string;
  city?: string;
  category?: string;
  sort?: EventSort;
  dateFrom?: string;
  dateTo?: string;
  maxPrice?: number;
  limit?: number;
}

export interface NewBooking {
  eventId: string;
  seats: string[];
  name: string;
  email: string;
  phone: string;
  method: PayMethod;
  whatsappOptIn: boolean;
}

export const api = {
  // auth
  register: (body: { name: string; email: string; password: string; role: Role }) =>
    request<AuthResponse>("/auth/register", "POST", body),
  login: (email: string, password: string) => request<AuthResponse>("/auth/login", "POST", { email, password }),
  me: () => request<User>("/auth/me"),
  updateProfile: (name: string) => request<User>("/auth/me", "PATCH", { name }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>("/auth/change-password", "POST", { currentPassword, newPassword }),

  // cities
  cities: () => request<City[]>("/cities"),

  // public events
  listEvents: (f: EventFilters = {}) => {
    const pairs = Object.entries(f)
      .filter(([, v]) => v !== undefined && v !== "" && v !== "All")
      .map(([k, v]) => [k, String(v)]);
    const qs = new URLSearchParams(pairs).toString();
    return request<EventItem[]>(`/events${qs ? `?${qs}` : ""}`);
  },
  getEvent: (id: string) => request<EventItem>(`/events/${enc(id)}`),

  // organizer
  createEvent: (input: EventInput) => request<EventItem>("/events", "POST", input),
  updateEvent: (id: string, input: EventInput) => request<EventItem>(`/events/${enc(id)}`, "PUT", input),
  setEventStatus: (id: string, status: EventStatus) => request<EventItem>(`/events/${enc(id)}/status`, "PATCH", { status }),
  deleteEvent: (id: string) => request<void>(`/events/${enc(id)}`, "DELETE"),
  organizerEvents: () => request<OrganizerEvent[]>("/organizer/events"),
  eventBookings: (id: string) => request<Booking[]>(`/organizer/events/${enc(id)}/bookings`),
  checkIn: (bookingId: string) => request<CheckinResult>("/organizer/checkin", "POST", { bookingId }),

  // fan bookings
  createBooking: (body: NewBooking) => request<Booking>("/bookings", "POST", body),
  myBookings: () => request<Booking[]>("/bookings/me"),
  getBooking: (id: string) => request<Booking>(`/bookings/${enc(id)}`),
  cancelBooking: (id: string) => request<Booking>(`/bookings/${enc(id)}/cancel`, "POST"),
  resendBooking: (id: string, channel: DeliveryChannel) => request<Booking>(`/bookings/${enc(id)}/resend`, "POST", { channel }),
  downloadTicket: (id: string) => download(`/bookings/${enc(id)}/ticket.pdf`, `GigPass-Ticket-${id}.pdf`),
  downloadReceipt: (id: string) => download(`/bookings/${enc(id)}/receipt.pdf`, `GigPass-Receipt-${id}.pdf`),

  // support
  contact: (body: { name: string; email: string; topic: string; message: string }) =>
    request<{ id: string }>("/contact", "POST", body),
};
