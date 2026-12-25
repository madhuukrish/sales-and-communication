export const siteConfig = {
  name: "Sales and Communication",
  shortName: "S&C",
  tagline: "Strategic sales enablement and high-trust business communication.",
  description:
    "Sales and Communication helps growing organizations sharpen messaging, align revenue teams, train leaders, and close higher-value opportunities with clarity.",
  email: "hello@salesandcommunication.local",
  phone: "+1 (555) 234-5678",
  address: "420 Market Plaza, Suite 900, Business District",
  officeHours: "Monday – Friday, 9:00 AM – 5:00 PM",
  currency: "USD",
  defaultTimezone: "UTC",
  navLinks: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/services", label: "Services" },
    { href: "/contact", label: "Contact" },
  ],
  stats: [
    { value: "180+", label: "Teams Coached" },
    { value: "34%", label: "Avg. Close-Rate Lift" },
    { value: "98%", label: "Client Satisfaction" },
    { value: "12+ yrs", label: "Advisory Experience" },
  ],
  testimonials: [
    {
      quote:
        "Sales and Communication transformed how our account executives run discovery calls. Within one quarter our pipeline conversion jumped noticeably.",
      author: "Priya Nair",
      role: "VP of Revenue, Northstar Logistics",
    },
    {
      quote:
        "Their executive messaging workshop finally got our product, marketing, and sales teams speaking the exact same language to enterprise buyers.",
      author: "Daniel Brooks",
      role: "Founder, Crestline Software",
    },
    {
      quote:
        "Practical, structured, and zero fluff. Every coaching session gave our managers tools they used on client calls the very next morning.",
      author: "Meera Kapoor",
      role: "Head of Client Success, Meridian Advisory",
    },
  ],
  values: [
    {
      title: "Clarity Over Complexity",
      description:
        "Great communication strips away jargon so buyers and teams understand value within seconds.",
    },
    {
      title: "Measurable Revenue Impact",
      description:
        "Every playbook, workshop, and coaching track connects directly to pipeline quality, velocity, and retention.",
    },
    {
      title: "Respectful Persistence",
      description:
        "We teach consultative selling rooted in active listening, credibility, and genuine problem solving.",
    },
    {
      title: "Practical Execution",
      description:
        "We leave behind reusable scripts, call scorecards, and review habits—not slide decks that gather dust.",
    },
  ],
  team: [
    {
      name: "Aarav Mehta",
      role: "Managing Partner & Sales Strategist",
      bio: "Former enterprise revenue director specializing in B2B sales process design and complex deal execution.",
      initials: "AM",
    },
    {
      name: "Hannah Carter",
      role: "Director of Executive Communication",
      bio: "Advises founders and senior leaders on board presentations, keynote storytelling, and high-stakes negotiation.",
      initials: "HC",
    },
    {
      name: "Rohan Sharma",
      role: "Head of Enablement & Coaching",
      bio: "Builds onboarding programs, call-review cadences, and frontline manager playbooks for fast-growing teams.",
      initials: "RS",
    },
  ],
  faqs: [
    {
      question: "How do I schedule an initial consultation?",
      answer:
        "Create a free customer account and book an open slot directly through our portal—or reach out via the Contact page and our team will coordinate a time.",
    },
    {
      question: "Do you work with both small teams and enterprise organizations?",
      answer:
        "Yes. We tailor engagements for founder-led businesses, mid-market sales teams, and multi-region enterprise departments.",
    },
    {
      question: "Can sessions be held remotely or in person?",
      answer:
        "All advisory and coaching sessions can be run virtually worldwide or onsite by arrangement.",
    },
    {
      question: "Can I reschedule or cancel an appointment?",
      answer:
        "Yes. You can manage, reschedule, or cancel upcoming appointments anytime from your customer portal according to the booking notice window.",
    },
  ],
} as const;
