import {
  BadgeCheck,
  BarChart3,
  ClipboardList,
  Contact,
  Home,
  LayoutGrid,
  type LucideIcon,
  Megaphone,
  MessagesSquare,
  Receipt,
  Settings,
  Share2,
  Target,
  Users,
  UsersRound,
} from "lucide-react";
import type { FeatureKey } from "./features";

/**
 * One icon per product feature, so the sidebar, the client Home and the onboarding
 * wizard all draw a feature the same way. Keyed by FeatureKey, exhaustively, so a
 * new feature must pick an icon here.
 */
export const FEATURE_ICONS: Record<FeatureKey, LucideIcon> = {
  home: Home,
  work: ClipboardList,
  "organic-social": Share2,
  campaigns: Megaphone,
  community: MessagesSquare,
  creators: Users,
  scope: Target,
  reports: BarChart3,
  team: UsersRound,
  people: Contact,
  approvers: BadgeCheck,
  invoices: Receipt,
  tools: LayoutGrid,
  settings: Settings,
};
