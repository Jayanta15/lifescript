export type UserProfile = "markets" | "corporate" | "founders";

export interface ProfileDefinition {
  id: UserProfile;
  label: string;
  shortLabel: string;
  audience: string;
  description: string;
}

export const PROFILES: ProfileDefinition[] = [
  {
    id: "markets",
    label: "Financial Markets & Investing",
    shortLabel: "Markets & Investing",
    audience: "Traders, PMs, Analysts, CIOs",
    description: "Investment Committees, intraday drawdowns, deal exclusivity, risk mandates, and quarterly attribution.",
  },
  {
    id: "corporate",
    label: "Corporate Leadership & Strategy",
    shortLabel: "Corporate & Strategy",
    audience: "Strategy Consultants, VPs, CXOs",
    description: "Steering Committees, reorg fallout, cross-BU alignment loops, CEO tradeoffs, and enterprise delivery.",
  },
  {
    id: "founders",
    label: "Startup Founders & VCs",
    shortLabel: "Founders & VCs",
    audience: "Founders, CEOs, CTOs, Venture Partners",
    description: "Board deck ambushes, co-founder pivot tension, runway loops, investor double binds, and GTM execution.",
  },
];

const PROFILE_KEY = "life-script:profile";
const TUTORIAL_DONE_KEY = "life-script:tutorial-done";

export function getSavedProfile(): UserProfile | null {
  try {
    const val = localStorage.getItem(PROFILE_KEY);
    if (val === "markets" || val === "corporate" || val === "founders") return val;
    return null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, profile);
  } catch {
    // ignore storage errors
  }
}

export function clearSavedProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isTutorialDone(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markTutorialDone() {
  try {
    localStorage.setItem(TUTORIAL_DONE_KEY, "1");
  } catch {
    // ignore storage errors
  }
}
