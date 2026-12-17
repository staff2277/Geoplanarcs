export type UserRole = "admin" | "client";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  company?: string;
  phone?: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface CustomPlanAsset {
  id: string;
  title: string;
  type: string;
  caption: string;
  url: string;
  fileName: string;
  mimeType: string;
  uploadedAt: string;
}

export interface CustomModel3DAsset {
  mode: "glb" | "parametric";
  fileUrl?: string;
  fileName?: string;
  templateProjectId?: string;
}

export interface ClientShowcase {
  id: string;
  slug: string;
  referenceCode: string;
  title: string;
  subtitle: string;
  location: string;
  category: string;
  summary: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  accessPasscodeHash: string;
  isPublicLink: boolean;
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
  notesForClient: string;
  plans2D: CustomPlanAsset[];
  model3D: CustomModel3DAsset;
  createdAt: string;
  updatedAt: string;
}

