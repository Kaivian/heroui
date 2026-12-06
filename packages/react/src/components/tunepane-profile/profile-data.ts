import {TunepaneDjPro, TunepanePro, TunepaneProducer} from "../tunepane-icons";

export type TunepaneProfilePlan = "free" | "pro" | "dj-pro" | "producer";

export interface TunepaneProfileUser {
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  city?: string;
  country?: string;
  customBadge?: string | null;
  displayName: string;
  firstName?: string;
  isVerified?: boolean;
  lastName?: string;
  plan?: TunepaneProfilePlan;
}

export const PLAN_LABELS: Record<Exclude<TunepaneProfilePlan, "free">, string> = {
  "dj-pro": "DJ Pro",
  pro: "Tunepane Pro",
  producer: "Producer",
};

export const PLAN_ICONS: Record<Exclude<TunepaneProfilePlan, "free">, typeof TunepanePro> = {
  "dj-pro": TunepaneDjPro,
  pro: TunepanePro,
  producer: TunepaneProducer,
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();

  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}
