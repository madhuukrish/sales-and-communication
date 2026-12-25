export const DEFAULT_SERVICES = [
  {
    slug: "sales-strategy-audit",
    name: "Sales Strategy Audit",
    category: "Sales Enablement",
    shortDescription:
      "End-to-end review of your sales funnel, messaging consistency, and conversion bottlenecks with an actionable 90-day roadmap.",
    description:
      "Our Sales Strategy Audit examines how prospects move from first touch to closed deal. We evaluate discovery transcripts, pipeline stages, outreach templates, and proposal structures to uncover hidden drop-offs and build a focused improvement plan your team can execute immediately.",
    deliverables: JSON.stringify([
      "Full funnel & conversion diagnostic report",
      "Messaging gap analysis across target buyer personas",
      "Updated qualification & discovery call checklist",
      "Prioritized 90-day revenue action roadmap",
    ]),
    durationMinutes: 60,
    priceCents: 35000,
    currency: "USD",
    isActive: true,
    sortOrder: 1,
  },
  {
    slug: "executive-communication-coaching",
    name: "Executive Communication Coaching",
    category: "Leadership & Messaging",
    shortDescription:
      "One-on-one coaching for founders, directors, and sales leaders on high-stakes presentations, board updates, and buyer trust.",
    description:
      "Sharpen clarity, presence, and persuasion when it matters most. We partner with executives preparing for enterprise negotiations, keynote talks, investor pitches, or sensitive stakeholder conversations using structured storytelling frameworks and live feedback.",
    deliverables: JSON.stringify([
      "Recorded mock presentation & detailed critique",
      "Narrative arc & key-message architecture",
      "Q&A and objection anticipation prep sheet",
      "Personalized speaking & pacing playbook",
    ]),
    durationMinutes: 60,
    priceCents: 45000,
    currency: "USD",
    isActive: true,
    sortOrder: 2,
  },
  {
    slug: "team-sales-workshop",
    name: "B2B Sales & Discovery Workshop",
    category: "Team Training",
    shortDescription:
      "Interactive group workshop equipping sales teams with consultative questioning, value framing, and confident objection handling.",
    description:
      "Designed for account executives, SDRs, and client-facing specialists, this hands-on workshop replaces rigid scripts with repeatable conversation frameworks. Teams practice real scenarios from your pipeline so skills transfer directly to live buyer calls.",
    deliverables: JSON.stringify([
      "Tailored live workshop session for up to 15 participants",
      "Role-play scenarios built around your real offers",
      "Downloadable discovery & objection-handling playbook",
      "Manager coaching scorecard for ongoing reinforcement",
    ]),
    durationMinutes: 90,
    priceCents: 120000,
    currency: "USD",
    isActive: true,
    sortOrder: 3,
  },
  {
    slug: "negotiation-and-closing-clinic",
    name: "Negotiation & Closing Clinic",
    category: "Sales Enablement",
    shortDescription:
      "Practical strategy session to navigate pricing pushback, procurement stalls, and multi-stakeholder deal alignment.",
    description:
      "Stop discounting unnecessarily or losing momentum near the finish line. In this focused clinic, we break down active deals, map decision-maker priorities, craft mutually valuable trade-offs, and establish clear next-step commitments.",
    deliverables: JSON.stringify([
      "Live deal-review breakdown & stakeholder map",
      "Value-defense scripts for pricing pushback",
      "Follow-up email templates for stalled opportunities",
      "Mutual action plan template",
    ]),
    durationMinutes: 60,
    priceCents: 40000,
    currency: "USD",
    isActive: true,
    sortOrder: 4,
  },
  {
    slug: "brand-messaging-playbook",
    name: "Brand & Value Messaging Playbook",
    category: "Leadership & Messaging",
    shortDescription:
      "Unify how marketing, sales, and leadership articulate your value proposition across decks, emails, and calls.",
    description:
      "When every department describes your business differently, buyers hesitate. We interview stakeholders and distill your sharpest positioning into a clear, consistent messaging playbook that accelerates sales cycles and lifts reply rates.",
    deliverables: JSON.stringify([
      "Core positioning statement & elevator pitches",
      "Persona-specific pain/value talking points",
      "Outbound email & LinkedIn messaging starter kit",
      "Competitive differentiation one-pager",
    ]),
    durationMinutes: 60,
    priceCents: 85000,
    currency: "USD",
    isActive: true,
    sortOrder: 5,
  },
  {
    slug: "discovery-consultation",
    name: "Initial Discovery Consultation",
    category: "Advisory",
    shortDescription:
      "A complimentary 30-minute conversation to understand your goals, challenges, and the right engagement path.",
    description:
      "Not sure which service fits best? Book a short, no-pressure introductory call. We'll discuss your current sales or communication goals, answer questions, and recommend practical next steps tailored to your team and timeline.",
    deliverables: JSON.stringify([
      "Focused 30-minute needs assessment",
      "Immediate quick-win observations",
      "Recommended engagement scope & timeline",
    ]),
    durationMinutes: 30,
    priceCents: 0,
    currency: "USD",
    isActive: true,
    sortOrder: 0,
  },
];

export const DEFAULT_BUSINESS_HOURS = [
  { dayOfWeek: 0, startTime: "09:00", endTime: "17:00", isOpen: false },
  { dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isOpen: true },
  { dayOfWeek: 2, startTime: "09:00", endTime: "17:00", isOpen: true },
  { dayOfWeek: 3, startTime: "09:00", endTime: "17:00", isOpen: true },
  { dayOfWeek: 4, startTime: "09:00", endTime: "17:00", isOpen: true },
  { dayOfWeek: 5, startTime: "09:00", endTime: "17:00", isOpen: true },
  { dayOfWeek: 6, startTime: "10:00", endTime: "14:00", isOpen: false },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  businessName: "Sales and Communication",
  businessEmail: "hello@salesandcommunication.local",
  businessPhone: "+1 (555) 234-5678",
  businessAddress: "420 Market Plaza, Suite 900, Business District",
  slotIntervalMinutes: "30",
  bufferMinutes: "15",
  minLeadHours: "2",
  cancellationWindowHours: "12",
  defaultBookingStatus: "pending",
  timezone: "UTC",
};
