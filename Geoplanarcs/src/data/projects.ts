export type ZoneType =
  | "living"
  | "bedroom"
  | "kitchen"
  | "courtyard"
  | "pool"
  | "terrace"
  | "study"
  | "utility"
  | "gallery";

export interface FurnitureSpec {
  type: "sofa" | "bed" | "dining" | "island" | "desk" | "lounger" | "bath";
  x: number;
  z: number;
  w: number;
  d: number;
  rotY?: number;
}

export interface RoomSpec {
  id: string;
  name: string;
  zoneType: ZoneType;
  areaSqm: number;
  dimensions: string;
  description: string;
  x: number;
  z: number;
  w: number;
  d: number;
  floorMaterial: "oak" | "stone" | "tile" | "grass" | "water" | "concrete";
  wallHeight?: number;
  hasRoof?: boolean;
  furniture?: FurnitureSpec[];
}

export interface WallSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  height?: number;
  thickness?: number;
  windowRatio?: number; // 0 = solid, >0 = glazed section
}

export interface TreeSpec {
  x: number;
  z: number;
  scale?: number;
  kind?: "tropical" | "palm";
}

export interface PlanPlate {
  src: string;
  title: string;
  type: string;
  caption: string;
}

export interface ArchitecturalProject {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: string;
  location: string;
  summary: string;
  specs: {
    plotSize: string;
    totalArea: string;
    footprint: string;
    levels: string;
    bedrooms: string;
    bathrooms: string;
    scale: string;
    estimatedTimeline: string;
  };
  cadWidth: number; // meters
  cadDepth: number; // meters
  northAngleDeg: number;
  accentColor: string;
  roofStyle: "flat-cantilever" | "mixed-gable" | "monumental-cantilever";
  rooms: RoomSpec[];
  walls: WallSegment[];
  trees: TreeSpec[];
  planPlates: PlanPlate[];
}

export const ARCHITECTURAL_PROJECTS: ArchitecturalProject[] = [
  {
    id: "volta-courtyard-villa",
    code: "GP-ARC-01",
    title: "Volta Courtyard Villa",
    subtitle: "3-Bedroom Tropical Pavilion Residence with Central Pool Court",
    category: "Residential Villa",
    location: "Hohoe, Volta Region",
    summary:
      "Designed for tropical cross-ventilation and indoor-outdoor living, this courtyard villa wraps private bedroom suites and an open living pavilion around a sun-drenched timber deck and plunge pool.",
    specs: {
      plotSize: "24m × 22m (528 m²)",
      totalArea: "286 m²",
      footprint: "18m × 16m",
      levels: "1 + Mezzanine Loft",
      bedrooms: "3 Suites",
      bathrooms: "3.5 Baths",
      scale: "1 : 100",
      estimatedTimeline: "8 – 10 Months",
    },
    cadWidth: 18,
    cadDepth: 16,
    northAngleDeg: 22,
    accentColor: "#1f7a44",
    roofStyle: "mixed-gable",
    rooms: [
      {
        id: "living-pavilion",
        name: "Living Pavilion",
        zoneType: "living",
        areaSqm: 44,
        dimensions: "7.5m × 5.8m",
        description:
          "Double-aspect social lounge opening directly onto the shaded courtyard terrace via sliding glass walls.",
        x: 5.5,
        z: 5.0,
        w: 7.5,
        d: 5.8,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [
          { type: "sofa", x: 7.8, z: 7.4, w: 2.8, d: 1.0 },
          { type: "sofa", x: 10.6, z: 6.4, w: 1.0, d: 2.2 },
          { type: "desk", x: 8.6, z: 8.8, w: 1.4, d: 0.7 },
        ],
      },
      {
        id: "kitchen-dining",
        name: "Kitchen & Dining",
        zoneType: "kitchen",
        areaSqm: 29,
        dimensions: "5.5m × 5.2m",
        description:
          "Chef's island kitchen and 6-seat dining hall anchored to the north-west garden edge with clerestory lighting.",
        x: 1.0,
        z: 1.0,
        w: 5.5,
        d: 5.2,
        floorMaterial: "tile",
        hasRoof: true,
        furniture: [
          { type: "island", x: 3.4, z: 2.4, w: 2.4, d: 1.0 },
          { type: "dining", x: 3.5, z: 4.5, w: 2.2, d: 1.2 },
        ],
      },
      {
        id: "master-suite",
        name: "Master Suite",
        zoneType: "bedroom",
        areaSqm: 32,
        dimensions: "5.0m × 6.4m",
        description:
          "Private east-wing primary bedroom with walk-in wardrobe alcove, lounge bay, and views to the rear garden.",
        x: 13.0,
        z: 1.0,
        w: 4.0,
        d: 6.4,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [{ type: "bed", x: 15.0, z: 3.5, w: 2.0, d: 2.2 }],
      },
      {
        id: "guest-suite",
        name: "South Bedroom Suite",
        zoneType: "bedroom",
        areaSqm: 26,
        dimensions: "4.0m × 6.5m",
        description:
          "Self-contained guest suite with private veranda access and en-suite bathroom facilities.",
        x: 13.0,
        z: 8.5,
        w: 4.0,
        d: 6.5,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [{ type: "bed", x: 15.0, z: 12.0, w: 1.8, d: 2.1 }],
      },
      {
        id: "study-loft",
        name: "Gabled Study & Entry",
        zoneType: "study",
        areaSqm: 24,
        dimensions: "6.5m × 3.8m",
        description:
          "Architectural studio & reception gallery beneath a pitched timber gable roof overlooking the front lawn.",
        x: 6.5,
        z: 1.0,
        w: 6.5,
        d: 4.0,
        floorMaterial: "oak",
        wallHeight: 3.6,
        hasRoof: true,
        furniture: [{ type: "desk", x: 9.5, z: 2.8, w: 2.2, d: 0.9 }],
      },
      {
        id: "utility-bath",
        name: "Bath & Utility Core",
        zoneType: "utility",
        areaSqm: 14,
        dimensions: "4.0m × 3.5m",
        description:
          "Centralized wet core housing dual bathrooms, laundry, and solar inverter service closet.",
        x: 13.0,
        z: 7.4,
        w: 4.0,
        d: 1.1,
        floorMaterial: "tile",
        hasRoof: true,
        furniture: [{ type: "bath", x: 15.0, z: 7.9, w: 1.6, d: 0.8 }],
      },
      {
        id: "courtyard-terrace",
        name: "Outdoor Lounge Deck",
        zoneType: "terrace",
        areaSqm: 42,
        dimensions: "7.0m × 6.0m",
        description:
          "Stone-paved and timber-decked entertainment court with shaded pergola seating.",
        x: 1.0,
        z: 9.0,
        w: 7.0,
        d: 6.0,
        floorMaterial: "stone",
        wallHeight: 0.4,
        hasRoof: false,
        furniture: [
          { type: "lounger", x: 2.6, z: 12.2, w: 1.9, d: 0.8 },
          { type: "lounger", x: 2.6, z: 13.4, w: 1.9, d: 0.8 },
          { type: "dining", x: 5.8, z: 12.5, w: 1.8, d: 1.8 },
        ],
      },
      {
        id: "plunge-pool",
        name: "Courtyard Plunge Pool",
        zoneType: "pool",
        areaSqm: 18,
        dimensions: "4.5m × 4.0m",
        description:
          "Recessed reflection and plunge pool cooling prevailing breezes entering the living pavilion.",
        x: 8.2,
        z: 11.2,
        w: 4.5,
        d: 3.8,
        floorMaterial: "water",
        wallHeight: 0.35,
        hasRoof: false,
      },
      {
        id: "west-garden",
        name: "West Lawn & Entry Walk",
        zoneType: "courtyard",
        areaSqm: 26,
        dimensions: "4.5m × 5.8m",
        description:
          "Landscaped tropical garden strip with stepping pavers and native drought-tolerant planting.",
        x: 1.0,
        z: 6.2,
        w: 4.5,
        d: 2.8,
        floorMaterial: "grass",
        wallHeight: 0.3,
        hasRoof: false,
      },
    ],
    walls: [
      // Perimeter outer shell
      { x1: 1, z1: 1, x2: 17, z2: 1, height: 3.2, thickness: 0.24, windowRatio: 0.35 },
      { x1: 17, z1: 1, x2: 17, z2: 15, height: 3.2, thickness: 0.24, windowRatio: 0.4 },
      { x1: 17, z1: 15, x2: 13, z2: 15, height: 3.2, thickness: 0.24, windowRatio: 0.3 },
      { x1: 1, z1: 1, x2: 1, z2: 9, height: 3.2, thickness: 0.24, windowRatio: 0.4 },
      // Low courtyard garden wall
      { x1: 1, z1: 9, x2: 1, z2: 15, height: 0.9, thickness: 0.2 },
      { x1: 1, z1: 15, x2: 13, z2: 15, height: 0.9, thickness: 0.2 },
      // Interior partitions
      { x1: 6.5, z1: 1, x2: 6.5, z2: 5, height: 3.0, thickness: 0.18 },
      { x1: 13, z1: 1, x2: 13, z2: 15, height: 3.0, thickness: 0.18, windowRatio: 0.2 },
      { x1: 1, z1: 6.2, x2: 5.5, z2: 6.2, height: 3.0, thickness: 0.18, windowRatio: 0.5 },
      { x1: 5.5, z1: 5, x2: 5.5, z2: 10.8, height: 3.0, thickness: 0.18, windowRatio: 0.6 },
      { x1: 5.5, z1: 10.8, x2: 13, z2: 10.8, height: 3.0, thickness: 0.18, windowRatio: 0.7 },
      { x1: 13, z1: 7.4, x2: 17, z2: 7.4, height: 3.0, thickness: 0.16 },
      { x1: 13, z1: 8.5, x2: 17, z2: 8.5, height: 3.0, thickness: 0.16 },
    ],
    trees: [
      { x: 2.2, z: 7.6, scale: 1.0, kind: "tropical" },
      { x: 11.8, z: 13.8, scale: 0.9, kind: "palm" },
      { x: 16.0, z: 14.0, scale: 1.1, kind: "tropical" },
      { x: 0.2, z: 3.5, scale: 1.15, kind: "tropical" },
    ],
    planPlates: [
      {
        src: "/plan2.png",
        title: "2D Furnished Floor Plan",
        type: "2D Orthographic Plan",
        caption:
          "Top-down architectural spatial layout showing bedroom wings, living court, and garden zones.",
      },
      {
        src: "/plan6.png",
        title: "Cutaway Villa Axonometric",
        type: "Isometric Section",
        caption:
          "Cutaway volumetric study illustrating dual pools, cantilevered timber framing, and deck stairs.",
      },
      {
        src: "/plan4.jpg",
        title: "Site Context & Landscape Masterplan",
        type: "Aerial Site Render",
        caption:
          "Full plot boundary walls, driveway entry, tropical perimeter planting, and poolside terrace.",
      },
      {
        src: "/plan1.jpg",
        title: "Section A-A & Foundation Blueprint",
        type: "Technical Construction Drawing",
        caption:
          "Annotated structural section, footing details, and dimensioned foundation plan (Scale 1:100).",
      },
    ],
  },
  {
    id: "hohoe-executive-residence",
    code: "GP-ARC-02",
    title: "Hohoe Executive Residence",
    subtitle: "Compact Split-Wing 2-Bedroom Modern Home with Raised Veranda",
    category: "Executive Home",
    location: "Hohoe Estates, Ghana",
    summary:
      "Ideal for diaspora homeowners and starter estates, this efficient footprint pairs an open-plan kitchen/dining hall with twin private bedrooms, clerestory daylight bands, and an elevated front stone patio.",
    specs: {
      plotSize: "18m × 16m (288 m²)",
      totalArea: "168 m²",
      footprint: "14m × 12m",
      levels: "Single Storey + Clerestory",
      bedrooms: "2 Bedrooms",
      bathrooms: "2 Baths",
      scale: "1 : 75",
      estimatedTimeline: "5 – 6 Months",
    },
    cadWidth: 14,
    cadDepth: 12,
    northAngleDeg: -15,
    accentColor: "#228b4c",
    roofStyle: "flat-cantilever",
    rooms: [
      {
        id: "exec-kitchen-dining",
        name: "Open Kitchen & Dining",
        zoneType: "kitchen",
        areaSqm: 34,
        dimensions: "5.2m × 6.5m",
        description:
          "Warm timber cabinetry, central prep island, and bright corner dining area framed by ribbon windows.",
        x: 1.0,
        z: 1.0,
        w: 5.2,
        d: 6.5,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [
          { type: "dining", x: 3.0, z: 3.0, w: 2.0, d: 1.1 },
          { type: "island", x: 3.8, z: 5.6, w: 2.0, d: 0.9 },
        ],
      },
      {
        id: "exec-living",
        name: "Central Lounge",
        zoneType: "living",
        areaSqm: 26,
        dimensions: "4.6m × 5.6m",
        description:
          "Sunlit living room buffered by full-height timber-framed glass doors leading to the front stone terrace.",
        x: 6.2,
        z: 2.8,
        w: 3.4,
        d: 4.7,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [{ type: "sofa", x: 7.9, z: 5.0, w: 2.2, d: 1.2 }],
      },
      {
        id: "exec-bedroom-1",
        name: "Primary Bedroom",
        zoneType: "bedroom",
        areaSqm: 22,
        dimensions: "4.4m × 5.0m",
        description:
          "Quiet rear bedroom suite with built-in timber wardrobes and broad north-east clerestory glazing.",
        x: 9.6,
        z: 1.0,
        w: 3.4,
        d: 5.2,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [{ type: "bed", x: 11.2, z: 3.3, w: 1.8, d: 2.1 }],
      },
      {
        id: "exec-bedroom-2",
        name: "Front Guest Suite",
        zoneType: "bedroom",
        areaSqm: 19,
        dimensions: "3.8m × 5.0m",
        description:
          "Flexible guest room or executive home office with corner picture windows overlooking the entry steps.",
        x: 9.6,
        z: 6.2,
        w: 3.4,
        d: 4.8,
        floorMaterial: "oak",
        hasRoof: true,
        furniture: [{ type: "bed", x: 11.3, z: 8.6, w: 1.7, d: 2.0 }],
      },
      {
        id: "exec-bath",
        name: "Shared Bath & Linen",
        zoneType: "utility",
        areaSqm: 10,
        dimensions: "3.4m × 1.8m",
        description:
          "Compact ventilated bath core linking the kitchen hall and bedroom wing.",
        x: 6.2,
        z: 1.0,
        w: 3.4,
        d: 1.8,
        floorMaterial: "tile",
        hasRoof: true,
        furniture: [{ type: "bath", x: 7.9, z: 1.8, w: 1.6, d: 0.8 }],
      },
      {
        id: "exec-patio",
        name: "Stepped Stone Patio",
        zoneType: "terrace",
        areaSqm: 31,
        dimensions: "8.6m × 3.5m",
        description:
          "Elevated entry veranda with twin architectural step runs and perimeter planter boxes.",
        x: 1.0,
        z: 7.5,
        w: 8.6,
        d: 3.5,
        floorMaterial: "stone",
        wallHeight: 0.4,
        hasRoof: false,
        furniture: [{ type: "lounger", x: 5.2, z: 9.2, w: 1.8, d: 1.2 }],
      },
    ],
    walls: [
      { x1: 1, z1: 1, x2: 13, z2: 1, height: 3.1, thickness: 0.22, windowRatio: 0.45 },
      { x1: 13, z1: 1, x2: 13, z2: 11, height: 3.1, thickness: 0.22, windowRatio: 0.5 },
      { x1: 13, z1: 11, x2: 9.6, z2: 11, height: 3.1, thickness: 0.22, windowRatio: 0.55 },
      { x1: 1, z1: 1, x2: 1, z2: 7.5, height: 3.1, thickness: 0.22, windowRatio: 0.5 },
      { x1: 1, z1: 7.5, x2: 9.6, z2: 7.5, height: 3.0, thickness: 0.18, windowRatio: 0.72 },
      { x1: 1, z1: 7.5, x2: 1, z2: 11, height: 0.75, thickness: 0.18 },
      { x1: 1, z1: 11, x2: 9.6, z2: 11, height: 0.75, thickness: 0.18 },
      { x1: 6.2, z1: 1, x2: 6.2, z2: 7.5, height: 2.9, thickness: 0.16 },
      { x1: 9.6, z1: 1, x2: 9.6, z2: 11, height: 2.9, thickness: 0.16 },
      { x1: 6.2, z1: 2.8, x2: 9.6, z2: 2.8, height: 2.9, thickness: 0.16 },
      { x1: 9.6, z1: 6.2, x2: 13, z2: 6.2, height: 2.9, thickness: 0.16 },
    ],
    trees: [
      { x: 13.4, z: 9.8, scale: 1.0, kind: "tropical" },
      { x: 0.4, z: 10.6, scale: 0.8, kind: "tropical" },
      { x: 4.5, z: 11.4, scale: 0.7, kind: "tropical" },
    ],
    planPlates: [
      {
        src: "/plan3.png",
        title: "Isometric Interior Cutaway",
        type: "3D Presentation Plate",
        caption:
          "Cutaway isometric render highlighting timber flooring, raised front steps, and open-plan kitchen.",
      },
      {
        src: "/plan3.jpg",
        title: "Studio Dark Presentation View",
        type: "Atmospheric Cutaway",
        caption:
          "High-contrast presentation render emphasizing warm interior lighting and glazed front facade.",
      },
      {
        src: "/plan1.png",
        title: "CAD Axonometric Linework",
        type: "2D Technical Axonometric",
        caption:
          "Clean monochrome architectural line drawing with dimension ticks and structural grid callouts.",
      },
      {
        src: "/plan5.jpg",
        title: "Structural Wireframe Study",
        type: "Technical Drafting Plate",
        caption:
          "Sectional linework blueprint used for contractor coordination and municipal permit review.",
      },
    ],
  },
  {
    id: "geoplanarcs-civic-hub",
    code: "GP-ARC-03",
    title: "Geoplanarcs Cantilever Hub",
    subtitle: "Two-Storey Architectural Studio & Commercial Showcase Pavilion",
    category: "Commercial & Civic",
    location: "Central Business District, Hohoe",
    summary:
      "Inspired by monumental tropical brutalism, this commercial headquarters features a sweeping cantilevered upper gallery, glazed ground-floor exhibition hall, external ceremonial stairs, and a reflective water plaza.",
    specs: {
      plotSize: "28m × 22m (616 m²)",
      totalArea: "420 m²",
      footprint: "20m × 14m",
      levels: "2 Storeys",
      bedrooms: "4 Studio Bays",
      bathrooms: "4 Restrooms",
      scale: "1 : 125",
      estimatedTimeline: "12 – 14 Months",
    },
    cadWidth: 20,
    cadDepth: 14,
    northAngleDeg: 0,
    accentColor: "#14532d",
    roofStyle: "monumental-cantilever",
    rooms: [
      {
        id: "hub-exhibition-hall",
        name: "Glazed Exhibition Hall",
        zoneType: "gallery",
        areaSqm: 84,
        dimensions: "12.0m × 7.0m",
        description:
          "Column-free double-aspect ground gallery with full-height curtain glazing overlooking the reflecting court.",
        x: 2.0,
        z: 3.0,
        w: 12.0,
        d: 7.0,
        floorMaterial: "concrete",
        wallHeight: 3.5,
        hasRoof: true,
        furniture: [
          { type: "desk", x: 5.5, z: 6.2, w: 3.2, d: 1.2 },
          { type: "sofa", x: 10.5, z: 6.4, w: 2.8, d: 1.1 },
        ],
      },
      {
        id: "hub-cantilever-studio",
        name: "Design & CAD Studio",
        zoneType: "study",
        areaSqm: 52,
        dimensions: "8.0m × 6.5m",
        description:
          "Protected studio wing beneath the concrete cantilever housing drafting desks and model workshop.",
        x: 14.0,
        z: 3.0,
        w: 4.5,
        d: 7.0,
        floorMaterial: "oak",
        wallHeight: 3.5,
        hasRoof: true,
        furniture: [
          { type: "desk", x: 16.2, z: 5.0, w: 2.2, d: 0.9 },
          { type: "desk", x: 16.2, z: 7.8, w: 2.2, d: 0.9 },
        ],
      },
      {
        id: "hub-boardroom",
        name: "Executive Boardroom",
        zoneType: "living",
        areaSqm: 28,
        dimensions: "7.0m × 4.0m",
        description:
          "Acoustic client briefing suite for diaspora consultations, land title reviews, and 3D walkthroughs.",
        x: 2.0,
        z: 1.0,
        w: 10.0,
        d: 2.0,
        floorMaterial: "oak",
        wallHeight: 3.5,
        hasRoof: true,
        furniture: [{ type: "dining", x: 7.0, z: 2.0, w: 3.6, d: 1.1 }],
      },
      {
        id: "hub-reflecting-pool",
        name: "Reflecting Water Plaza",
        zoneType: "pool",
        areaSqm: 48,
        dimensions: "12.0m × 4.0m",
        description:
          "Shallow architectural mirror basin amplifying sunset reflections across the ground-level glass facade.",
        x: 2.0,
        z: 10.2,
        w: 12.0,
        d: 3.0,
        floorMaterial: "water",
        wallHeight: 0.25,
        hasRoof: false,
      },
      {
        id: "hub-plaza-steps",
        name: "Monumental Entry Terrace",
        zoneType: "terrace",
        areaSqm: 24,
        dimensions: "4.5m × 3.2m",
        description:
          "Broad concrete arrival steps connecting the public forecourt to the upper mezzanine gallery.",
        x: 14.0,
        z: 10.0,
        w: 4.5,
        d: 3.2,
        floorMaterial: "concrete",
        wallHeight: 0.35,
        hasRoof: false,
      },
    ],
    walls: [
      { x1: 2, z1: 1, x2: 18.5, z2: 1, height: 3.5, thickness: 0.28 },
      { x1: 18.5, z1: 1, x2: 18.5, z2: 10, height: 3.5, thickness: 0.28, windowRatio: 0.25 },
      { x1: 2, z1: 1, x2: 2, z2: 10, height: 3.5, thickness: 0.28, windowRatio: 0.35 },
      { x1: 2, z1: 10, x2: 14, z2: 10, height: 3.5, thickness: 0.2, windowRatio: 0.85 },
      { x1: 14, z1: 3, x2: 14, z2: 10, height: 3.5, thickness: 0.22 },
      { x1: 2, z1: 3, x2: 18.5, z2: 3, height: 3.5, thickness: 0.2, windowRatio: 0.3 },
    ],
    trees: [
      { x: 0.8, z: 12.5, scale: 1.2, kind: "tropical" },
      { x: 19.2, z: 2.2, scale: 1.0, kind: "palm" },
      { x: 19.2, z: 12.2, scale: 1.1, kind: "tropical" },
    ],
    planPlates: [
      {
        src: "/bg7.jpg",
        title: "Exterior Cantilever Perspective",
        type: "Architectural Visualization",
        caption:
          "Monumental cantilevered concrete upper volume over a sunlit glazed ground-floor pavilion.",
      },
      {
        src: "/plan6.jpg",
        title: "Studio Axonometric Massing",
        type: "Volumetric Section",
        caption:
          "Clean isometric cutaway studying multi-zone spatial flow and water court alignment.",
      },
      {
        src: "/plan1.jpg",
        title: "Structural Section & Footings",
        type: "Blueprint Sheet",
        caption:
          "Technical elevation and foundation detail sheet prepared for structural engineering sign-off.",
      },
    ],
  },
];

