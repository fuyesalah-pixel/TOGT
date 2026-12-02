import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronRight,
  Coffee,
  Compass,
  Cpu,
  Globe,
  Handshake,
  Leaf,
  MapPin,
  Package,
  Plane,
  Route,
  Scissors,
  Settings,
  ShieldCheck,
  Ship,
  Shirt,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  plane: Plane,
  compass: Compass,
  ship: Ship,
  shirt: Shirt,
  coffee: Coffee,
  building: Building2,
  truck: Truck,
  cpu: Cpu,
  globe: Globe,
  shield: ShieldCheck,
  route: Route,
  handshake: Handshake,
  leaf: Leaf,
  scissors: Scissors,
  settings: Settings,
  package: Package,
  sparkles: Sparkles,
  arrow: ArrowRight,
  "arrow-up": ArrowUpRight,
  check: Check,
  chevron: ChevronRight,
  pin: MapPin,
};

export function Icon({
  name,
  className,
  strokeWidth = 1.6,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Component = ICONS[name] ?? Sparkles;
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export function hasIcon(name: string): boolean {
  return Boolean(ICONS[name]);
}

export const ICON_NAMES = Object.keys(ICONS);
