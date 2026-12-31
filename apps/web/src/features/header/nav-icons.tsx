import type { ComponentType, SVGProps } from "react";
import {
  BrushIcon,
  CameraIcon,
  FeatherIcon,
  FilmIcon,
  GridIcon,
  PaletteIcon,
  PinIcon,
  ScissorsIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/** One icon per header link (the ids come from config/nav.ts). Used by the Discover panel, the phone menu and search. */
export const NAV_ICONS: Record<string, IconComponent> = {
  inspiration: SparklesIcon,
  categories: GridIcon,
  styles: PaletteIcon,
  locations: PinIcon,
  trust: ShieldCheckIcon,
  "our-story": FeatherIcon,
};

/** The crafts shown in the phone menu. */
export const CRAFT_ICONS = {
  photo: CameraIcon,
  film: FilmIcon,
  beauty: BrushIcon,
  artists: PaletteIcon,
  salon: ScissorsIcon,
} as const;
