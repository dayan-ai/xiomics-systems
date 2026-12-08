import type { ServiceId } from "@/lib/content";

// Portfolio entries for /work/. An entry is rendered only when it is published, approved and backed by public
// evidence. Never add client work, outcomes, logos or testimonials without the client's written approval.

export type ProjectCategory =
  | "internal"
  | "hackathon"
  | "technical-demo"
  | "product-concept"
  | "client-engagement";

export type PublicationStatus = "published" | "draft";

export type EvidenceKind =
  | "public-repository"
  | "organiser-confirmation"
  | "git-history"
  | "owner-statement"
  | "client-approval";

export interface ProjectEvidence {
  kind: EvidenceKind;
  detail: string;
  url?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Recognition {
  label: string;
  // Rendered only when a public source is recorded here.
  evidenceUrl?: string;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  status: PublicationStatus;
  // Who approved publication and when. Required before status can be "published".
  publicationApproval?: string;
  relationship: string;
  period?: string;
  summary: string;
  problem?: string;
  approach: readonly string[];
  stack: readonly string[];
  relatedServices: readonly ServiceId[];
  links: readonly ProjectLink[];
  attribution?: string;
  licence?: string;
  recognition?: Recognition;
  evidence: readonly ProjectEvidence[];
  missing: readonly string[];
}

export const categoryLabels: Record<ProjectCategory, string> = {
  internal: "Internal project",
  hackathon: "Hackathon project",
  "technical-demo": "Technical demonstration",
  "product-concept": "Product concept",
  "client-engagement": "Client engagement",
};

export const categoryDescriptions: Record<ProjectCategory, string> = {
  "client-engagement":
    "Paid work for a client, published only with the client's written approval.",
  internal: "Systems we build and run for Xiomics Systems itself.",
  hackathon: "Work built under competition rules and time limits.",
  "technical-demo": "Working demonstrations of a technique, not deployed for a client.",
  "product-concept": "Ideas we are exploring, with their current status stated plainly.",
};

export const projects: readonly Project[] = [
  {
    slug: "ares-accord",
    title: "ARES Accord",
    category: "hackathon",
    status: "published",
    publicationApproval: "Approved by the owner, 2026-11-27.",
    relationship:
      "Founder-developed hackathon project. It is not a Xiomics Systems client engagement or a production deployment.",
    period: "Built in a 24-hour hackathon in October 2026; maintained since as open source",
    summary:
      "A multi-agent negotiation simulator in which LLM agents negotiate how to share scarce resources, while deterministic code, not a model, decides what gets approved.",
    problem:
      "LLM agents can invent numbers, claim agreements that never happened or ignore constraints. The engineering question was how to get useful negotiation behaviour from agents while guaranteeing that nothing invalid is ever approved.",
    approach: [
      "Five agents with their own prompts, goals, constraints and persisted memory; every agent turn is a separate model call.",
      "Agents choose from fixed, published option packages, so they cannot invent or edit the numbers.",
      "Pure functions re-validate every plan, and an approval gate the agents cannot bypass requires a validator pass and unanimous votes on the current plan version.",
      "Crisis events arriving mid-plan trigger replanning, or a justified infeasible verdict that names the blocking constraints.",
      "Runs with several hosted model providers or a local model.",
    ],
    stack: ["Python", "Streamlit", "SQLite", "pytest", "GitHub Actions"],
    relatedServices: ["agents", "integrations"],
    links: [{ label: "Source code on GitHub", href: "https://github.com/dayan-ai/ares-accord" }],
    attribution:
      "Built for the Loopverse Challenge, designed by LIFIX Labs. The challenge concept, rules and starter materials belong to the organisers.",
    licence:
      "The founder's own code is MIT-licensed. Challenge materials and third-party components are excluded and remain under their own terms.",
    evidence: [
      {
        kind: "public-repository",
        detail: "Public source repository with an automated test suite and continuous integration.",
        url: "https://github.com/dayan-ai/ares-accord",
      },
      { kind: "git-history", detail: "Every commit is by the founder; there are no co-authors." },
    ],
    missing: [],
  },
];

// A published entry needs a recorded approval and at least one public, linkable piece of evidence.
// Client engagements additionally need the client's written approval on record.
export function isPublishable(project: Project): boolean {
  const hasApproval = Boolean(project.publicationApproval?.trim());
  const hasPublicEvidence = project.evidence.some((item) => Boolean(item.url));
  const clientApproved =
    project.category !== "client-engagement" ||
    project.evidence.some((item) => item.kind === "client-approval");
  return hasApproval && hasPublicEvidence && clientApproved;
}

export const publishedProjects: readonly Project[] = projects.filter(
  (project) => project.status === "published",
);

// Fails the build rather than publishing an unsupported entry.
for (const project of publishedProjects) {
  if (!isPublishable(project)) {
    throw new Error(
      `Portfolio entry "${project.slug}" is marked published without a recorded approval and public evidence.`,
    );
  }
}

export function projectsForService(id: ServiceId): readonly Project[] {
  return publishedProjects.filter((project) => project.relatedServices.includes(id));
}
