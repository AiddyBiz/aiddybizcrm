import { LEADS } from "@/lib/leads-data";

export type ProjectCTA = { id: string; label: string; url: string };

export type Project = {
  id: string;
  slug: string;
  name: string;
  headline: string;
  type: string;
  loc: string;
  price: string;
  config: string;
  status: string;
  hue: number;
  views: number;
  downloads: number;
  revisits: number;
  priceViews: number;
  leads: number;
  galleryUrls: string[];
  amenities: string[];
  agentName: string;
  agentPhone: string;
  youtubeUrl?: string;
  brochurePdfName?: string;
  brochureUrl?: string;
  description?: string;
  mapEmbed?: string;
  ctas: ProjectCTA[];
};

export type ProjectPageVisit = {
  id: string;
  viewedAt: string;
  durationSeconds: number;
};

export type ProjectShare = {
  id: string;
  projectId: string;
  leadId: string;
  leadName: string;
  leadSlug: string;
  agentName: string;
  agentPhone: string;
  createdAt: string;
  views: ProjectPageVisit[];
};

export type ProjectClientActivity = {
  leadId: string;
  leadName: string;
  totalViews: number;
  timeSpentSeconds: number;
  lastViewedAt: string | null;
  visits: ProjectPageVisit[];
};

export type ProjectInsights = {
  totalShares: number;
  totalViews: number;
  seenShares: number;
  unseenShares: number;
  clients: ProjectClientActivity[];
};

type TrackerState = {
  projects: Project[];
  shares: ProjectShare[];
  anonymousViews: Record<string, number>;
};

const STORAGE_KEY = "aiddybiz:project-page-tracking";
export const PROJECT_DATA_EVENT = "aiddybiz:project-page-data-changed";

export const DEFAULT_PROJECT_PAGES: Project[] = [
  {
    id: "p1", slug: "aiddy-green-acres", name: "Aiddy Green Acres", headline: "A quieter way to come home", type: "Plotting", loc: "Devanahalli", price: "45 – 85L", config: "1200–2400 sqft", status: "Booking", hue: 162, views: 1240, downloads: 184, revisits: 92, priceViews: 312, leads: 42,
    galleryUrls: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=80"],
    amenities: ["Gated community", "Landscaped parks", "Wide internal roads", "Clubhouse"], agentName: "AiddyBiz Property Advisor", agentPhone: "+919999999999", description: "A thoughtfully planned plotted community with generous open spaces, calm surroundings, and convenient access to North Bengaluru.", mapEmbed: "https://maps.google.com/?q=Devanahalli+Bengaluru", ctas: [{ id: "c1", label: "Book Site Visit", url: "https://wa.me/919999999999" }],
  },
  {
    id: "p2", slug: "lakeview-township", name: "Lakeview Township", headline: "Room to grow, space to breathe", type: "Gated Township", loc: "Sarjapur", price: "1.2 – 2.4 Cr", config: "Villas + Plots", status: "Launch", hue: 200, views: 980, downloads: 142, revisits: 64, priceViews: 248, leads: 28,
    galleryUrls: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85", "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80"],
    amenities: ["Lake-facing promenade", "Clubhouse", "Swimming pool", "Fitness studio", "Children’s play area"], agentName: "AiddyBiz Property Advisor", agentPhone: "+919999999999", description: "A connected township near Sarjapur with a relaxed, open-air feel and homes designed for everyday family life.", mapEmbed: "https://maps.google.com/?q=Sarjapur+Bengaluru", ctas: [],
  },
  {
    id: "p3", slug: "sunrise-villas", name: "Sunrise Villas", headline: "Your own little corner of Whitefield", type: "Villas", loc: "Whitefield", price: "2.5 – 4.1 Cr", config: "3,4 BHK", status: "U/C", hue: 30, views: 612, downloads: 88, revisits: 41, priceViews: 156, leads: 19,
    galleryUrls: ["https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1600573472550-8090b5e0745d?auto=format&fit=crop&w=1400&q=80"],
    amenities: ["Private garden", "Gated security", "Clubhouse", "Jogging trail", "EV charging"], agentName: "AiddyBiz Property Advisor", agentPhone: "+919999999999", description: "Contemporary villas with private outdoor space, tucked into a well-connected Whitefield neighbourhood.", mapEmbed: "https://maps.google.com/?q=Whitefield+Bengaluru", ctas: [],
  },
  {
    id: "p4", slug: "palm-farmhouses", name: "Palm Farmhouses", headline: "Make room for slower weekends", type: "Farmhouses", loc: "Nandi Hills", price: "65L – 1.1 Cr", config: "1 acre+", status: "Ready", hue: 130, views: 824, downloads: 122, revisits: 58, priceViews: 198, leads: 24,
    galleryUrls: ["https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=80"],
    amenities: ["Private farm plots", "Green belt views", "Gated entry", "Community orchard"], agentName: "AiddyBiz Property Advisor", agentPhone: "+919999999999", description: "A peaceful farmhouse community near Nandi Hills, designed for fresh-air escapes and long weekends.", mapEmbed: "https://maps.google.com/?q=Nandi+Hills+Bengaluru", ctas: [],
  },
  {
    id: "p5", slug: "skyline-residences", name: "Skyline Residences", headline: "A brighter perspective on city living", type: "Flats", loc: "Hebbal", price: "78L – 1.4 Cr", config: "2,3 BHK", status: "Launch", hue: 260, views: 540, downloads: 76, revisits: 32, priceViews: 124, leads: 17,
    galleryUrls: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85", "https://images.unsplash.com/photo-1600573472550-8090b5e0745d?auto=format&fit=crop&w=1400&q=80", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"],
    amenities: ["Sky lounge", "Fitness centre", "Landscaped deck", "24/7 security", "Covered parking"], agentName: "AiddyBiz Property Advisor", agentPhone: "+919999999999", description: "Light-filled apartments in Hebbal, with thoughtful shared spaces and quick access across North Bengaluru.", mapEmbed: "https://maps.google.com/?q=Hebbal+Bengaluru", ctas: [],
  },
];

export function slugForLead(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function demoVisits(offsetsInMinutes: number[], durations: number[]): ProjectPageVisit[] {
  return offsetsInMinutes.map((offset, index) => ({
    id: `demo-view-${offset}-${durations[index] ?? 0}`,
    viewedAt: new Date(Date.now() - offset * 60_000).toISOString(),
    durationSeconds: durations[index] ?? 0,
  }));
}

function initialTrackerState(): TrackerState {
  const shares: ProjectShare[] = [];
  DEFAULT_PROJECT_PAGES.forEach((project) => {
    const matches = LEADS.filter((lead) => lead.project === project.name);
    const firstLead = matches[0];
    if (firstLead) {
      const isSunriseVillas = project.id === "p3";
      shares.push({
        id: `demo-share-${project.id}-${firstLead.id}`,
        projectId: project.id,
        leadId: firstLead.id,
        leadName: firstLead.name,
        leadSlug: slugForLead(firstLead.name),
        agentName: project.agentName,
        agentPhone: project.agentPhone,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60_000).toISOString(),
        views: isSunriseVillas
          ? demoVisits([4 * 24 * 60, 2 * 24 * 60, 8 * 60, 65], [48, 52, 54, 46])
          : demoVisits([5 * 60, 2 * 60], [55, 42]),
      });
    }
    const secondLead = matches[1];
    if (secondLead) {
      shares.push({
        id: `demo-share-${project.id}-${secondLead.id}`,
        projectId: project.id,
        leadId: secondLead.id,
        leadName: secondLead.name,
        leadSlug: slugForLead(secondLead.name),
        agentName: project.agentName,
        agentPhone: project.agentPhone,
        createdAt: new Date(Date.now() - 6 * 60 * 60_000).toISOString(),
        views: [],
      });
    }
  });
  return { projects: DEFAULT_PROJECT_PAGES, shares, anonymousViews: {} };
}

function writeState(state: TrackerState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep the mock flow usable when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(PROJECT_DATA_EVENT));
}

function readState(): TrackerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TrackerState>;
      const fallback = initialTrackerState();
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
        shares: Array.isArray(parsed.shares) ? parsed.shares : fallback.shares,
        anonymousViews: parsed.anonymousViews && typeof parsed.anonymousViews === "object" ? parsed.anonymousViews : fallback.anonymousViews,
      };
    }
  } catch {
    // Replace malformed mock data with the in-app demo set below.
  }
  const initial = initialTrackerState();
  writeState(initial);
  return initial;
}

export function getProjectPages() {
  return readState().projects;
}

export function getProjectPageBySlug(slug: string) {
  return readState().projects.find((project) => project.slug === slug);
}

export function saveProjectPage(project: Project) {
  const state = readState();
  const exists = state.projects.some((item) => item.id === project.id);
  const projects = exists
    ? state.projects.map((item) => item.id === project.id ? project : item)
    : [...state.projects, project];
  writeState({ ...state, projects });
}

export function createTrackedProjectShare(project: Project, leadId: string, agentName: string, agentPhone: string) {
  const lead = LEADS.find((item) => item.id === leadId);
  if (!lead) return null;
  const state = readState();
  const share: ProjectShare = {
    id: crypto.randomUUID(),
    projectId: project.id,
    leadId: lead.id,
    leadName: lead.name,
    leadSlug: slugForLead(lead.name),
    agentName,
    agentPhone,
    createdAt: new Date().toISOString(),
    views: [],
  };
  writeState({ ...state, shares: [share, ...state.shares] });
  return share;
}

export function getTrackedProjectShare(shareId: string) {
  return readState().shares.find((share) => share.id === shareId);
}

export function recordProjectPageView(projectId: string, leadSlug: string, shareId: string) {
  const state = readState();
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return null;

  let share = shareId ? state.shares.find((item) => item.id === shareId && item.projectId === projectId) : undefined;
  if (!share && leadSlug) {
    const lead = LEADS.find((item) => {
      const slug = slugForLead(item.name);
      return slug === leadSlug || slug.startsWith(`${leadSlug}-`);
    });
    if (lead) {
      share = state.shares.find((item) => item.projectId === projectId && item.leadId === lead.id);
      if (!share) {
        share = {
          id: `direct-${crypto.randomUUID()}`,
          projectId,
          leadId: lead.id,
          leadName: lead.name,
          leadSlug: slugForLead(lead.name),
          agentName: project.agentName,
          agentPhone: project.agentPhone,
          createdAt: new Date().toISOString(),
          views: [],
        };
      }
    }
  }

  if (!share) {
    writeState({ ...state, anonymousViews: { ...state.anonymousViews, [projectId]: (state.anonymousViews[projectId] ?? 0) + 1 } });
    return null;
  }

  const visit: ProjectPageVisit = { id: crypto.randomUUID(), viewedAt: new Date().toISOString(), durationSeconds: 0 };
  const exists = state.shares.some((item) => item.id === share?.id);
  const shares = exists
    ? state.shares.map((item) => item.id === share?.id ? { ...item, views: [...item.views, visit] } : item)
    : [{ ...share, views: [...share.views, visit] }, ...state.shares];
  writeState({ ...state, shares });
  return { shareId: share.id, visitId: visit.id, agentName: share.agentName, agentPhone: share.agentPhone };
}

export function updateProjectPageViewDuration(projectId: string, shareId: string, visitId: string, durationSeconds: number) {
  const state = readState();
  const shares = state.shares.map((share) => share.projectId !== projectId || share.id !== shareId
    ? share
    : { ...share, views: share.views.map((visit) => visit.id === visitId ? { ...visit, durationSeconds: Math.max(0, durationSeconds) } : visit) });
  writeState({ ...state, shares });
}

export function getProjectInsights(projectId: string): ProjectInsights {
  const state = readState();
  const shares = state.shares.filter((share) => share.projectId === projectId);
  const clientMap = new Map<string, ProjectClientActivity>();
  shares.forEach((share) => {
    const existing = clientMap.get(share.leadId);
    const visits = [...(existing?.visits ?? []), ...share.views];
    clientMap.set(share.leadId, {
      leadId: share.leadId,
      leadName: share.leadName,
      totalViews: visits.length,
      timeSpentSeconds: visits.reduce((total, visit) => total + visit.durationSeconds, 0),
      lastViewedAt: visits.map((visit) => visit.viewedAt).sort((a, b) => b.localeCompare(a))[0] ?? null,
      visits: visits.sort((a, b) => b.viewedAt.localeCompare(a.viewedAt)),
    });
  });
  const viewedShares = shares.filter((share) => share.views.length > 0);
  return {
    totalShares: shares.length,
    totalViews: shares.reduce((total, share) => total + share.views.length, state.anonymousViews[projectId] ?? 0),
    seenShares: viewedShares.length,
    unseenShares: shares.length - viewedShares.length,
    clients: [...clientMap.values()].sort((a, b) => (b.lastViewedAt ?? "").localeCompare(a.lastViewedAt ?? "")),
  };
}