import {
  FiAperture,
  FiHeadphones,
  FiMic,
  FiMusic,
  FiPenTool,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export interface StudioCategory {
  name: string;
  description: string;
  image: string;
  Icon: IconType;
}

export const STUDIO_CATEGORIES: readonly StudioCategory[] = [
  {
    name: "Photo Studio",
    description: "Shape the light and bring your next visual story to life.",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80",
    Icon: FiAperture,
  },
  {
    name: "Sound Stage",
    description: "Find room for full-scale sets, crews, and production days.",
    image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&q=80",
    Icon: FiMusic,
  },
  {
    name: "Podcast Room",
    description: "Record clear conversations in a studio-ready setting.",
    image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&q=80",
    Icon: FiMic,
  },
  {
    name: "Music Suite",
    description: "Make space for focused writing, rehearsing, and recording.",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80",
    Icon: FiHeadphones,
  },
  {
    name: "Art Workshop",
    description: "Create, experiment, and get hands-on in a dedicated workspace.",
    image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80",
    Icon: FiPenTool,
  },
];
