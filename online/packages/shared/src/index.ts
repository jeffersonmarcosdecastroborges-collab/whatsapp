export type TenantRole = "owner" | "admin" | "supervisor" | "agent";
export type WhatsAppAccountStatus = "pending" | "connected" | "disconnected" | "suspended" | "error";
export interface ApiHealth {
  ok: boolean;
  service: string;
  environment: string;
  timestamp: string;
}
