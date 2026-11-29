/** The words and colours of the LearnTogether page, kept apart from the layout so they are easy to edit. */

export const LT_COLORS = {
  paper: "#f4f0e6",
  ink: "#151716",
  lime: "#b8ef5a",
  blue: "#8cc2ff",
  coral: "#ff8a78",
  lilac: "#d4bcff",
  sun: "#ffd76a",
} as const;

export type CharacterName = "designer" | "coder" | "marketer" | "maker";

/** The illustrated crew (transparent WebP, about 600px square). */
export const MASCOTS: Record<CharacterName, { src: string; alt: string }> = {
  designer: { src: "/images/learn-together/mascot-designer.webp", alt: "Designer mascot working on a laptop on a beanbag" },
  coder: { src: "/images/learn-together/mascot-coder.webp", alt: "Coder mascot, a blue cat in round shades, waving" },
  marketer: { src: "/images/learn-together/mascot-marketer.webp", alt: "Marketer mascot, a lamb in headphones, running" },
  maker: { src: "/images/learn-together/mascot-maker.webp", alt: "Maker mascot, a green cat on a skateboard" },
};

export const INTRO =
  "LearnTogether is Incial's learning initiative designed to help students move beyond theory and start building real-world skills.";

export const INTRO_TAGLINE = "We don't just teach concepts. We help you create with them.";

export const CURIOSITY_LINES = ["No large classrooms.", "No rigid systems.", "Just people learning by doing."] as const;

export const JOIN_POINTS = [
  { title: "Join a workshop.", text: "Hands-on sessions where you make something from the first hour." },
  { title: "Work with peers.", text: "Learn alongside designers, coders and marketers who build like you." },
  { title: "Ship real output.", text: "Leave with portfolio-ready work, not just notes." },
] as const;

export interface ExploreTrack {
  title: string;
  text: string;
  color: string;
  character: CharacterName;
}

export const EXPLORE: ReadonlyArray<ExploreTrack> = [
  { title: "Design", text: "Branding, UI/UX, visual systems, creative thinking.", color: LT_COLORS.lilac, character: "designer" },
  { title: "Technology", text: "Digital tools, product building, automation, systems.", color: LT_COLORS.blue, character: "coder" },
  { title: "Marketing", text: "Strategy, social growth, campaign execution, storytelling.", color: LT_COLORS.coral, character: "marketer" },
  { title: "Creative Skills", text: "Ideation, presentation, communication, execution.", color: LT_COLORS.sun, character: "maker" },
];

export interface JourneyStep {
  title: string;
  text: string;
  color: string;
}

export const JOURNEY: ReadonlyArray<JourneyStep> = [
  { title: "Discover", text: "Understand what the skill truly means, why it matters and where it's applied.", color: LT_COLORS.lime },
  { title: "Learn", text: "Break down the fundamentals, tools, systems and frameworks.", color: LT_COLORS.blue },
  { title: "Build", text: "Create something real: a brand identity, a campaign plan, a prototype, a workflow.", color: LT_COLORS.coral },
  { title: "Apply", text: "Use it in real scenarios and leave with portfolio-ready output.", color: LT_COLORS.lilac },
];

export const APPROACH_TEXT = [
  "Incial was built because we learned together. LearnTogether exists so the next generation can do the same, but faster, better, and with guidance.",
  "We believe practical learning should be accessible, structured, and community-driven.",
] as const;

export const APPROACH_TRAITS: ReadonlyArray<{ label: string; note: string }> = [
  { label: "Playful", note: "Curiosity first. We learn by trying things, not by memorising them." },
  { label: "Collaborative", note: "Designers, coders and marketers build side by side, like a real team." },
  { label: "Skill-driven", note: "Every session leaves you able to do something you could not do before." },
  { label: "Outcome-focused", note: "You leave with real work to show, not just notes." },
];

export const CLOSING_TEXT = "No fees. No prerequisites. Just show up ready to build something that matters.";
