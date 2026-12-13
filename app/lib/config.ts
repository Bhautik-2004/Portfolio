export const metaData = {
  // Live site URL, no trailing slash. Google, sitemaps, canonical tags and
  // the agent (markdown) endpoints are all built from this.
  baseUrl: "https://bhautikvaghamshi.vercel.app",
  title: "Bhautik Vaghamshi",
  name: "Bhautik Vaghamshi",
  ogImage: "/og",
  description:
    "Bhautik Vaghamshi is a Computer Science & Engineering student and developer working on Machine Learning, Deep Learning, AI research and web development.",
  // Paste the content value of the Google Search Console "HTML tag"
  // verification here, or set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION on Vercel.
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
};

export const socialLinks = {
  twitter: "https://x.com/bhautikvg",
  github: "https://github.com/bhautik-2004",
  instagram: "https://www.instagram.com/bhautikvaghamshi",
  linkedin: "https://www.linkedin.com/in/bhautik2004",
  email: "mailto:bhautikvaghamshi81@gmail.com",
};

export const profile = {
  cvUrl:
    "https://drive.google.com/file/d/1fJ7kFhxvMXp82IYvRcU2OHbheyvT9UrH/view?usp=sharing",
  role: "Computer Science & Engineering student, ML/AI developer and researcher",
  bio: [
    "I'm Bhautik Vaghamshi, a student and developer who loves exploring AI, Machine Learning, and web development. I spend my time building projects that are both fun and practical, from interactive web apps to intelligent models.",
    "I'm particularly interested in research and experimentation. I love taking concepts from theory and turning them into practical applications, while also documenting insights and lessons through my blog.",
    "This is where I share my projects, research experiments, and personal explorations in AI and web development. You'll find my latest work, blog posts, and experiments all in one place. Dive in, explore, and don't hesitate to reach out if you'd like to exchange ideas or collaborate!",
  ],
  interests: [
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "Generative models (GANs, VAEs, Transformers)",
    "Computer Vision",
    "Natural Language Processing",
    "Web development (Next.js, React)",
  ],
};

export const photos = [
  { src: "/photos/GDG-AHM-2025-1.jpeg", alt: "GDG Ahmedabad 2025" },
  { src: "/photos/GDG-AHM-2025-2.jpeg", alt: "GDG Ahmedabad 2025" },
  { src: "/photos/SSIP-2025.jpeg", alt: "SSIP 2025 Presentation" },
  { src: "/photos/UDZ-1.jpeg", alt: "UDZ 2026" },
  { src: "/photos/SSIP-2025.jpeg", alt: "UDZ 2026" },
];
