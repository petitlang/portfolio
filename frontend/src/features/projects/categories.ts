import {
  BrainCircuit,
  Coffee,
  Cpu,
  Database,
  FlaskConical,
  Globe,
  type LucideIcon,
  Network,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { Category } from "@/lib/content/types";

/** One icon per category, so a card reads at a glance. */
export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  web: Globe,
  java: Coffee,
  python: Terminal,
  ai: BrainCircuit,
  embedded: Cpu,
  security: ShieldCheck,
  distributed: Network,
  data: Database,
  devops: Server,
  testing: FlaskConical,
};
