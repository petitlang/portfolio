import {
  Flag,
  type LucideIcon,
  MessageSquareQuote,
  Split,
  Wrench,
} from "lucide-react";
import type { JournalKind } from "@/lib/content/types";

/** One icon per kind of entry; its word always stands next to it. */
export const KIND_ICON: Record<JournalKind, LucideIcon> = {
  feedback: MessageSquareQuote,
  problem: Wrench,
  decision: Split,
  milestone: Flag,
};
