export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Christopher Huang",
  handle: process.env.NEXT_PUBLIC_SITE_HANDLE || "christopherhuang",
  tagline:
    process.env.NEXT_PUBLIC_SITE_TAGLINE ||
    "I write about software, AI, books, and making things on the internet.",
  hero: {
    before: "Learning",
    highlight: "thoughtful",
    after: "AI tools & writing on the open web.",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://cshuangnet.vercel.app",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "me@cshuang.net",
  timeZone: process.env.NEXT_PUBLIC_TIME_ZONE || "Australia/Sydney",
  avatar: "/Avatar.jpg",
  seasonal: {
    variant: "christmas" as "christmas" | "none",
    badge: "Season’s Greetings · 2026",
    headline: "Wishing you warmth, clarity & calm.",
    locationLabel: "Melbourne · 37.8°S",
    hint: "Move cursor · Click to spark",
  },
  nav: [
    { label: "Writing", href: "/blog" },
    // { label: "Photos", href: "/photos" }, // Deactivated for now
    { label: "About", href: "/about" },
    { label: "Subscribe", href: "/subscribe" },
  ],
  social: {
    github: "https://github.com/CHIPSTER26",
    linkedin: "https://www.linkedin.com/in/c-h-675ab329/",
    x: "https://x.com/Christo90995906",
  },
  newsletter: {
    heading: "Every month",
    description: "A quiet note whenever I publish something new or find links worth sharing.",
  },
  about: {
    heading: "About me",
    intro: [
      "Hi! I'm an engineer and maker who enjoys building thoughtful tools, reading broadly, and keeping a public notebook of ideas.",
      "This site is modeled after a digital sketchbook: short link commentary, longer essays, and experiments—written in Notion and published automatically with Next.js and Tailwind CSS.",
    ],
    topics: [
      "Software engineering, developer tools, and web architecture",
      "Practical AI systems, interfaces, and small experiments",
      "Books, essays, and notes on craft and living well",
    ],
  },
} as const;
