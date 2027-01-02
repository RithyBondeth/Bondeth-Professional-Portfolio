import type {
  NavLink,
  SkillGroup,
  Experience,
  Project,
  SiteConfig,
  Education,
  Organization,
  Recognition,
  Video,
} from "@/features/portfolio/domain";
import { recentProjects } from "@/features/portfolio/data/recent-projects";

export const siteConfig: SiteConfig = {
  name: "Bondeth",
  // Canonical origin for metadata, OG images, sitemap and RSS. The env var lets
  // preview deployments describe themselves accurately.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://bondeth.dev").replace(
    /\/+$/,
    "",
  ),
  title: "Full Stack Developer & AI Engineer",
  tagline:
    "I build full-stack products and AI systems, from a bilingual hiring platform to native macOS tools and interactive 3D experiences.",
  bio: [
    "I'm Rithy Bondeth, a full stack developer and AI engineer based in Phnom Penh, Cambodia. I'm passionate about building high-quality digital experiences across web and mobile platforms.",
    "I specialize in modern TypeScript ecosystems (React, Next.js, Vue, Nuxt.js, Nest.js) and Python-based AI/ML workflows, with experience shipping products from internship to freelance to full-time at Digital Economy Business Committee under Ministry of Economy and Finance of Cambodia.",
    "I believe the best technology is invisible — it just works, and works beautifully.",
  ],
  email: "rithybondeth999@gmail.com",
  github: "https://github.com/RithyBondeth",
  linkedin: "https://linkedin.com/in/hem-rithybondeth",
  facebook: "https://www.facebook.com/profile.php?id=100094498908703",
  instagram: "https://www.instagram.com/r.bondeth/",
  youtube: "https://www.youtube.com/@rithybondeth6588",
  bondethOS: (
    process.env.NEXT_PUBLIC_BONDETH_OS_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://127.0.0.1:8889"
      : "https://os.bondeth.dev")
  ).replace(/\/+$/, ""),
  world3d: "https://3d.bondeth.dev",
  resume: "/files/bondeth-resume.pdf",
};

/**
 * Curated YouTube uploads, newest first. See Video for why this is a hand-kept
 * list rather than a Data API call.
 */
export const videos: Video[] = [
  {
    id: "LMBePWuJJJA",
    title: "How Does AI Actually Work? — Explained Simply",
    titleKm: "តើ AI ដំណើរការយ៉ាងដូចម្តេច? — ពន្យល់ដោយសាមញ្ញ",
    description:
      "A plain-language walkthrough of what actually happens inside a modern AI model — no maths background needed. Subtitled in Khmer.",
    descriptionKm:
      "ការពន្យល់ជាភាសាសាមញ្ញអំពីអ្វីដែលកើតឡើងនៅខាងក្នុងម៉ូដែល AI សម័យទំនើប ដោយមិនត្រូវការចំណេះដឹងគណិតវិទ្យា។ មានអក្សររត់ជាភាសាខ្មែរ។",
    thumbnail: "/thumbnails/how-ai-works-poster.webp",
    languages: ["en", "km"],
    topics: ["AI", "Fundamentals", "Explainer"],
    relatedPost: "can-ai-replace-humans",
  },
];

export const navLinks: NavLink[] = [
  { href: "/#process", label: "Process" },
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#experience", label: "Experience" },
  { href: "/#education", label: "Education" },
  { href: "/#recognition", label: "Recognition" },
  { href: "/#services", label: "Services" },
  { href: "/#projects", label: "Projects" },
  { href: "/labs", label: "Labs" },
  { href: "/blog", label: "Blog" },
  { href: "/news", label: "Technology News" },
  { href: "/#contact", label: "Contact" },
];

export const primaryNavLinks = navLinks.filter(
  ({ href }) => href !== "/#education" && href !== "/#recognition",
);

/**
 * Desktop navbar only: the homepage's own scroll-sections (About through
 * Services) collapse into a single "Explore" dropdown so the bar isn't a
 * long row of text links. Other destinations stay directly clickable.
 * The mobile menu and footer still use the full
 * `navLinks` / `primaryNavLinks` lists since a vertical list has no clutter
 * problem.
 */
const EXPLORE_HREFS = [
  "/#process",
  "/#about",
  "/#skills",
  "/#experience",
  "/#education",
  "/#recognition",
  "/#services",
];
export const exploreNavLinks = navLinks.filter(({ href }) =>
  EXPLORE_HREFS.includes(href),
);
export const topNavLinks = navLinks.filter(
  ({ href }) => !EXPLORE_HREFS.includes(href),
);

export const skillGroups: SkillGroup[] = [
  {
    category: "Frontend",
    skills: [
      { name: "TypeScript", icon: "SiTypescript", color: "#3178C6", level: 3 },
      { name: "React", icon: "SiReact", color: "#61DAFB", level: 3 },
      {
        name: "Next.js",
        icon: "SiNextdotjs",
        color: "#FFFFFF",
        colorLight: "#0A0A0A",
        level: 3,
      },
      { name: "Vue", icon: "SiVuedotjs", color: "#4FC08D", level: 3 },
      { name: "Nuxt", icon: "SiNuxt", color: "#4FC08D", level: 3 },
      {
        name: "Tailwind CSS",
        icon: "SiTailwindcss",
        color: "#06B6D4",
        level: 3,
      },
      {
        name: "Three.js",
        icon: "SiThreedotjs",
        color: "#FFFFFF",
        colorLight: "#141413",
      },
      { name: "Vite", icon: "SiVite", color: "#646CFF" },
    ],
  },
  {
    category: "Backend",
    skills: [
      { name: "Python", icon: "SiPython", color: "#3776AB", level: 3 },
      { name: "Node.js", icon: "SiNodedotjs", color: "#339933", level: 3 },
      { name: "Nest.js", icon: "SiNestjs", color: "#E0234E", level: 3 },
      { name: "FastAPI", icon: "SiFastapi", color: "#009688", level: 2 },
      { name: "GraphQL", icon: "SiGraphql", color: "#E10098", level: 2 },
      { name: "RabbitMQ", icon: "SiRabbitmq", color: "#FF6600" },
      { name: "Rust", icon: "SiRust", color: "#FFFFFF", colorLight: "#141413" },
      { name: "Java", icon: "FaJava", color: "#E76F00" },
      { name: "Go", icon: "SiGo", color: "#00ADD8" },
    ],
  },
  {
    category: "Databases",
    skills: [
      { name: "PostgreSQL", icon: "SiPostgresql", color: "#4169E1", level: 3 },
      { name: "MongoDB", icon: "SiMongodb", color: "#47A248", level: 2 },
      { name: "Redis", icon: "SiRedis", color: "#FF4438", level: 2 },
    ],
  },
  {
    category: "AI & ML",
    skills: [
      {
        name: "OpenAI",
        icon: "SiOpenai",
        color: "#FFFFFF",
        colorLight: "#0A0A0A",
        level: 3,
      },
      { name: "Anthropic", icon: "SiAnthropic", color: "#D97757", level: 2 },
      { name: "Gemini", icon: "SiGooglegemini", color: "#8E75B2", level: 2 },
      { name: "LangChain", icon: "SiLangchain", color: "#10B981", level: 2 },
      { name: "LangGraph", icon: "SiLanggraph", color: "#26A69A", level: 2 },
      {
        name: "Ollama",
        icon: "SiOllama",
        color: "#FFFFFF",
        colorLight: "#0A0A0A",
        level: 2,
      },
      {
        name: "Hugging Face",
        icon: "SiHuggingface",
        color: "#FFD21E",
        level: 2,
      },
      {
        name: "ElevenLabs",
        icon: "SiElevenlabs",
        color: "#FFFFFF",
        colorLight: "#141413",
      },
      {
        name: "MCP",
        icon: "SiModelcontextprotocol",
        color: "#FFFFFF",
        colorLight: "#141413",
      },
      { name: "PyTorch", icon: "SiPytorch", color: "#EE4C2C" },
    ],
  },
  {
    category: "Mobile",
    skills: [
      { name: "Flutter", icon: "SiFlutter", color: "#54C5F8", level: 3 },
      { name: "Swift", icon: "SiSwift", color: "#F05138", level: 1 },
      { name: "Kotlin", icon: "SiKotlin", color: "#7F52FF", level: 1 },
      { name: "Dart", icon: "SiDart", color: "#0175C2" },
    ],
  },
  {
    category: "Cloud",
    skills: [
      {
        name: "Vercel",
        icon: "SiVercel",
        color: "#FFFFFF",
        colorLight: "#0A0A0A",
        level: 3,
      },
      { name: "Netlify", icon: "SiNetlify", color: "#00C7B7", level: 2 },
      {
        name: "DigitalOcean",
        icon: "SiDigitalocean",
        color: "#0080FF",
        level: 2,
      },
      { name: "AWS", icon: "FaAws", color: "#FF9900", level: 2 },
      { name: "GCP", icon: "SiGooglecloud", color: "#4285F4", level: 2 },
      { name: "Cloudflare", icon: "SiCloudflare", color: "#F38020", level: 2 },
      { name: "Firebase", icon: "SiFirebase", color: "#FF9100" },
    ],
  },
  {
    category: "DevOps & Tools",
    skills: [
      { name: "Docker", icon: "SiDocker", color: "#2496ED", level: 2 },
      { name: "Nginx", icon: "SiNginx", color: "#009639", level: 2 },
      {
        name: "GitHub Actions",
        icon: "SiGithubactions",
        color: "#2088FF",
        level: 2,
      },
      { name: "Git", icon: "SiGit", color: "#F05032", level: 3 },
      {
        name: "GitHub",
        icon: "SiGithub",
        color: "#FFFFFF",
        colorLight: "#181717",
        level: 3,
      },
      { name: "Linux", icon: "SiLinux", color: "#FCC624", level: 2 },
      { name: "Kubernetes", icon: "SiKubernetes", color: "#326CE5" },
    ],
  },
];

export const experiences: Experience[] = [
  {
    role: "Software Engineer",
    company: "Digital Economy and Business Committee",
    period: "2025 – Present",
    description:
      "Working as a Software Engineer, specializing in web and mobile app development. Building and maintaining production applications.",
    tags: ["Next.js", "Nest.js", "PostgreSQL", "Flutter", "FastAPI", "Docker"],
  },
  {
    role: "Full Stack Developer",
    company: "Mango-Byte",
    period: "2024 – 2025",
    description:
      "Working as a junior Full Stack Developer, specializing in web and mobile app development. Building and maintaining production applications across the full stack.",
    tags: ["React", "Next.js", "Nest.js", "PostgreSQL", "Flutter"],
  },
  {
    role: "Developer (Freelance Team Collaboration)",
    company: "Freelance",
    period: "2023 – 2024",
    description:
      "Collaborated with a freelancing team on web and mobile app development projects. Delivered multiple client projects including e-commerce and service platforms.",
    tags: ["Vue", "Nest.js", "PostgreSQL", "Flutter"],
  },
  {
    role: "Web Developer Internship",
    company: "ALLWEB IT Company Co., Ltd.",
    period: "Jun 2022 – Sep 2022",
    description:
      "Built an attendance management system and contributed to both frontend and backend development. Gained hands-on experience with enterprise web frameworks.",
    tags: ["Angular", "Symfony", "PHP", "MySQL"],
  },
  {
    role: "IT Supporter",
    company: "Pailin Province Hall",
    period: "2020 – 2021",
    description:
      "Provided IT support including hardware/software troubleshooting and system installation and configuration for government offices.",
    tags: ["Hardware", "Networking", "Windows"],
  },
  {
    role: "IDT Coding Instructor",
    company: "Cambodia Academy of Digital Technology",
    period: "Feb 2020 – May 2020",
    description:
      "Volunteered in the IDT Encoding Program, teaching high school students how to code using C/C++ fundamentals.",
    tags: ["C", "C++", "Teaching"],
  },
];

export const educations: Education[] = [
  {
    degree: "Bachelor of Computer Science",
    institution: "Cambodia Academy of Digital Technology (CADT)",
    period: "2020 – 2024",
    location: "Phnom Penh, Cambodia",
    description:
      "Pursued a bachelor's degree in Computer Science with a focus on software engineering, web development, and mobile app development. Graduated as a Techo Scholar.",
    achievements: [
      "Techo Scholar — merit-based scholarship for outstanding students",
    ],
  },
];

/** Newest first. Images live in /public/recognition, resized with EXIF/GPS stripped. */
export const recognitions: Recognition[] = [
  {
    id: "francotech-cambodia-pavilion-2026",
    title: "FrancoTech 2026 — Cambodia Pavilion Showcase",
    titleKm: "ការតាំងបង្ហាញនៅស្តង់កម្ពុជា — FrancoTech 2026",
    issuer:
      "Digital Economy and Business Committee (DEBC) · Techo Startup Center (TSC), MEF",
    issuerKm:
      "គណៈកម្មាធិការសេដ្ឋកិច្ច និងធុរកិច្ចឌីជីថល (DEBC) · មជ្ឈមណ្ឌលបណ្តុះធុរកិច្ចថ្មី «តេជោ» (TSC) ក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុ",
    date: "2026-11-15",
    dateLabel: "15 November 2026",
    dateLabelKm: "១៥ វិច្ឆិកា ២០២៦",
    location: "Phnom Penh, Cambodia",
    locationKm: "រាជធានីភ្នំពេញ",
    description:
      "Sole developer of the interactive pavilion display for Cambodia's Digital Economy and Business Committee (DEBC), built in collaboration with Techo Startup Center (TSC) of the Ministry of Economy and Finance for FrancoTech during the 20th Francophonie Summit in Phnom Penh. Presented live at the Cambodia pavilion during a visit by high-level leaders and delegations from Cambodia, France, and Vietnam.",
    descriptionKm:
      "អ្នកអភិវឌ្ឍតែម្នាក់គត់សម្រាប់អេក្រង់អន្តរកម្មនៅស្តង់កម្ពុជា របស់គណៈកម្មាធិការសេដ្ឋកិច្ច និងធុរកិច្ចឌីជីថល (DEBC) ដោយសហការជាមួយមជ្ឈមណ្ឌលបណ្តុះធុរកិច្ចថ្មី «តេជោ» (TSC) នៃក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុ សម្រាប់ព្រឹត្តិការណ៍ FrancoTech ក្នុងកិច្ចប្រជុំកំពូលហ្វ្រង់កូហ្វូនីលើកទី ២០ នៅរាជធានីភ្នំពេញ។ ត្រូវបានដាក់បង្ហាញផ្ទាល់នៅស្តង់កម្ពុជា ក្នុងដំណើរទស្សនកិច្ចរបស់ថ្នាក់ដឹកនាំជាន់ខ្ពស់ និងគណៈប្រតិភូមកពីប្រទេសកម្ពុជា បារាំង និងវៀតណាម។",
    metric: {
      value: "20th Summit",
      valueKm: "កិច្ចប្រជុំកំពូលលើកទី ២០",
      label:
        "Francophonie Summit (FrancoTech) — Cambodia Digital Economy Pavilion",
      labelKm:
        "កិច្ចប្រជុំកំពូលហ្វ្រង់កូហ្វូនី (FrancoTech) — ស្តង់សេដ្ឋកិច្ចឌីជីថលកម្ពុជា",
    },
    link: {
      href: "https://francotech-interaction-screen.vercel.app/",
      label: "Open interactive screen",
      labelKm: "បើកអេក្រង់អន្តរកម្ម",
    },
    cover: {
      src: "/recognition/francotech-delegation.webp",
      width: 1200,
      height: 960,
      alt: "High-level leaders and delegations from Cambodia, France, and Vietnam visiting the Cambodia pavilion at FrancoTech 2026",
      altKm:
        "ថ្នាក់ដឹកនាំជាន់ខ្ពស់ និងគណៈប្រតិភូកម្ពុជា បារាំង និងវៀតណាម ទស្សនាស្តង់កម្ពុជាក្នុងព្រឹត្តិការណ៍ FrancoTech 2026",
    },
    photos: [
      {
        src: "/recognition/francotech-portrait.webp",
        width: 1037,
        height: 1600,
        alt: "Bondeth standing in front of the live DEBC interactive touchscreen at the Cambodia pavilion",
        altKm:
          "ឫទ្ធីបណ្ឌិតឈរនៅមុខអេក្រង់អន្តរកម្ម DEBC ដែលកំពុងដំណើរការផ្ទាល់ នៅស្តង់កម្ពុជា",
      },
      {
        src: "/recognition/francotech-team.jpg",
        width: 2048,
        height: 1365,
        alt: "Eight team members in front of the interactive display at the Cambodia pavilion at FrancoTech 2026",
        altKm:
          "សមាជិកក្រុមប្រាំបីនាក់ថតរូបនៅមុខអេក្រង់អន្តរកម្មនៅស្តង់កម្ពុជាក្នុងព្រឹត្តិការណ៍ FrancoTech 2026",
      },
      {
        src: "/recognition/francotech-booth.webp",
        width: 1200,
        height: 1600,
        alt: "The Cambodia Digital Economy pavilion booth showing the wall-mounted touchscreen welcome screen and demo podiums",
        altKm:
          "ស្តង់សេដ្ឋកិច្ចឌីជីថលកម្ពុជា បង្ហាញអេក្រង់អន្តរកម្មធំជាប់ជញ្ជាំង និងកុំព្យូទ័របង្ហាញគំរូ",
      },
    ],
  },
  {
    id: "misti-informal-economy-2026",
    title: "Certificate of Appreciation",
    titleKm: "បណ្ណសរសើរ",
    issuer: "Ministry of Industry, Science, Technology & Innovation",
    issuerKm: "ក្រសួងឧស្សាហកម្ម វិទ្យាសាស្ត្រ បច្ចេកវិទ្យា និងនវានុវត្តន៍",
    date: "2026-11-12",
    dateLabel: "12 November 2026",
    dateLabelKm: "១២ វិច្ឆិកា ២០២៦",
    location: "Phnom Penh, Cambodia",
    locationKm: "រាជធានីភ្នំពេញ",
    description:
      "Recognized for active work promoting and accelerating the registration of informal-economy workers through the national digital platform, which passed 500,000 registrations by 30 September 2026. Presented at the ministry's partner appreciation ceremony, as staff of the General Secretariat of the Digital Economy and Business Committee.",
    descriptionKm:
      "ទទួលបណ្ណសរសើរចំពោះការខិតខំប្រឹងប្រែង និងការចូលរួមចំណែកយ៉ាងសកម្មក្នុងការផ្សព្វផ្សាយ និងជំរុញការចុះឈ្មោះអ្នកសេដ្ឋកិច្ចក្រៅប្រព័ន្ធតាមវេទិកាឌីជីថល ដែលមានអ្នកចុះឈ្មោះសរុបលើសពី ៥០០.០០០ នាក់ គិតត្រឹមថ្ងៃទី៣០ ខែកញ្ញា ឆ្នាំ២០២៦។ ប្រគល់ជូនក្នុងពិធីប្រគល់បណ្ណសរសើរដល់ដៃគូសហការ ក្នុងនាមជាបុគ្គលិកនៃអគ្គលេខាធិការដ្ឋាន គណៈកម្មាធិការសេដ្ឋកិច្ច និងធុរកិច្ចឌីជីថល។",
    metric: {
      value: "500,000+",
      valueKm: "៥០០.០០០+",
      label: "registrations on the digital platform by 30 Sep 2026",
      labelKm: "អ្នកចុះឈ្មោះលើវេទិកាឌីជីថល គិតត្រឹម ៣០ កញ្ញា ២០២៦",
    },
    link: {
      href: "https://informal.digitaleconomy.gov.kh/en",
      hrefKm: "https://informal.digitaleconomy.gov.kh/km",
      label: "View CamIE platform",
      labelKm: "មើលវេទិកា CamIE",
    },
    cover: {
      src: "/recognition/award-ceremony.webp",
      width: 2560,
      height: 2075,
      alt: "Bondeth receiving the certificate of appreciation on stage from the Minister at the award ceremony",
      altKm:
        "ឫទ្ធីបណ្ឌិតទទួលបណ្ណសរសើរពីឯកឧត្តមរដ្ឋមន្ត្រី នៅលើឆាកក្នុងពិធីប្រគល់បណ្ណសរសើរ",
    },
    certificate: {
      src: "/recognition/certificate.webp",
      width: 1810,
      height: 2560,
      alt: "Scan of the certificate of appreciation from the Ministry of Industry, Science, Technology & Innovation",
      altKm:
        "បណ្ណសរសើរពីក្រសួងឧស្សាហកម្ម វិទ្យាសាស្ត្រ បច្ចេកវិទ្យា និងនវានុវត្តន៍",
    },
    photos: [
      {
        src: "/recognition/portrait-close.webp",
        width: 1920,
        height: 2560,
        alt: "Bondeth holding the framed certificate in front of the ceremony screen",
        altKm: "ឫទ្ធីបណ្ឌិតកាន់បណ្ណសរសើរនៅមុខអេក្រង់ពិធី",
      },
      {
        src: "/recognition/portrait-stage.webp",
        width: 1806,
        height: 2560,
        alt: "Bondeth standing in the ceremony hall holding the certificate",
        altKm: "ឫទ្ធីបណ្ឌិតឈរក្នុងសាលពិធី កាន់បណ្ណសរសើរ",
      },
    ],
  },
];

export const organizations: Organization[] = [
  {
    name: "Mango-Byte Co., Ltd",
    logo: "/organizations/display/mango-byte-logo.png",
  },
  {
    name: "Cambodia Academy of Digital Technology",
    logo: "/organizations/display/cadt-logo.png",
  },
  {
    name: "Allweb Company Co., Ltd",
    logo: "/organizations/display/allweb-logo.png",
  },
  {
    name: "Pailin Province Hall",
    logo: "/organizations/display/pailin-province-hall-logo.png",
  },
  {
    name: "Apsara Talent",
    logo: "/project-logos/apsara-talent-at-512822149334.svg",
  },
  {
    name: "Digital Economy and Business Committee",
    logo: "/organizations/display/debc-logo.png",
  },
  {
    name: "Ministry of Economy and Finance",
    logo: "/organizations/display/mef-logo.png",
  },
];

export const projects: Project[] = [
  ...recentProjects,
  {
    slug: "bondex-notch",
    group: "developer-tools",
    title: "Bondex Notch",
    description:
      "A native macOS utility that turns the notch into a live view of your music, coding agents, running tasks, downloads, and system status.",
    overview:
      "Built in Swift and SwiftUI rather than Electron or an embedded web view, so it ships as one native binary instead of a bundled browser. Each widget owns its own polling lifecycle, which is what lets a widget you switch off stop sampling entirely rather than merely hide — the distinction that matters on a surface the machine keeps on screen all day.",
    tags: ["Swift", "SwiftUI", "macOS", "Apple Events"],
    category: "macOS",
    domains: ["Developer Tools"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    featuredResult: "Cut CPU use from 12–14% to 3% while playing music.",
    visibility: "public",
    links: [{ kind: "site", url: "https://bondex-notch.bondeth.site" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "On a MacBook the notch is dead space, while the things worth a glance — what's playing, a download finishing, whether a coding agent is still working — are scattered across the menu bar and separate windows. Anything that lives at the notch is on screen all day, so it has to stay quiet when nothing is happening and cost almost nothing to run.",
      constraints: [
        "macOS 14 or later, native on Apple Silicon and Intel",
        "Public APIs only — nothing that breaks on the next macOS update",
        "On screen all day, so idle CPU is the budget",
        "No account; everything stays on the Mac",
      ],
      decisions: [
        {
          title: "Animation belongs to Core Animation",
          body: "Driving the equaliser from SwiftUI kept the panel re-rendering on every display frame. Each bar now runs as a Core Animation handed to the render server, and the app's CPU use while music plays dropped from 12–14% to 3%.",
        },
        {
          title: "Media read from the apps themselves",
          body: "macOS has no public system-wide Now Playing API, and the private framework was locked down in macOS 15.4. Bondex asks Music and Spotify through their scripting dictionaries, and asks the browser tab holding the audio for its media session.",
          tradeoff:
            "Each app needs an Automation permission on first use, browsers need “Allow JavaScript from Apple Events” switched on once, and Firefox cannot be supported at all.",
        },
        {
          title: "Apple Events, batched",
          body: "Each Apple Event property is a separate round trip, so reading tabs one at a time cost 1.1 seconds per call. Fetching every tab's URL in a single event brought the same read down to about 185 ms.",
        },
        {
          title: "Agents detected, not configured",
          body: "Coding agents are found by executable name wherever they are installed, and shown as merely “Open” unless a hook reports what they are doing — agents spend most of a turn waiting on the network, so CPU usage cannot tell you.",
          tradeoff:
            "Without the optional hook Bondex can only say an agent is running, not whether it is thinking — so it says that rather than guessing.",
        },
      ],
      outcome:
        "Ships as a universal binary with no third-party dependencies, a 24-hour trial, and Stripe checkout on its own site; currently in early access.",
      metrics: [
        { value: "12–14% → 3%", label: "CPU while music plays" },
        { value: "1.1s → 185ms", label: "browser media read" },
        { value: "0", label: "third-party dependencies" },
        { value: "macOS 14+", label: "Apple Silicon & Intel" },
      ],
      gallery: [],
    },
    image: "/project-preview/bondex-notch.png",
    logo: "/project-logos/bondex-notch.webp",
  },
  {
    slug: "bondex-buddy",
    group: "developer-tools",
    title: "Bondex Buddy",
    description:
      "A quiet, pixel-art desktop companion for macOS and Windows — focus timer, tasks, reminders, temporary file drops, clipboard clips, water breaks, and agent handoffs right on your desk.",
    overview:
      "Built with Tauri v2, Rust, TypeScript, and an integer-scaled pixel Canvas renderer, paired with an interactive Next.js website featuring live companion habitats and a browser focus timer. All data stays local on the device with no accounts, analytics, or cloud storage, and switching among Blue Jelly, Ember, Moon, Moss, or the seven Avengers keeps active focus sessions and tasks intact.",
    tags: ["Tauri", "Rust", "TypeScript", "Next.js", "Canvas", "Vercel"],
    category: "macOS",
    domains: ["Developer Tools", "Productivity"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "site", url: "https://bondex-buddy.vercel.app" }],
    // Sourced from the project's own repository (README.md, website/README.md,
    // and docs). Verified at revision 9009f0f.
    caseStudy: {
      problem:
        "Everyday desk utilities — a focus timer, quick task reminders, clipboard clips, and temporary file drops — usually live inside heavy browser tabs or intrusive windows. Bondex Buddy folds them into a quiet, local-first pixel companion that rests at the edge of your screen without nagging.",
      constraints: [
        "Local-first on macOS and Windows — no accounts, analytics, cloud storage, or external APIs",
        "Never records keystroke contents, screenshots, or user activity history",
        "Integer-scaled pixel art with image smoothing disabled, muted-by-default audio, and OS reduced-motion support",
        "Transparent, click-through desktop overlay with hit-mask docking and single-instance startup",
      ],
      decisions: [
        {
          title: "Keep the engine pure and native integration narrow",
          body: "Mood, timer, and progression rules live in a framework-free TypeScript engine tested with Vitest, while the Rust Tauri v2 shell owns transparent window placement, hit-mask coordinates, menu bar/tray actions, and single-instance macOS reopen handling.",
        },
        {
          title: "Small pocket utilities that respect deep focus",
          body: "Clicking the companion opens a themed pocket holding Focus sessions and tasks, clipboard-to-task conversion, 24-hour temporary file drops, and coding-agent handoff shortcuts. Scheduled water-break visits wait for a running focus session to reach its break.",
        },
        {
          title: "Interactive Next.js habitat showcase on the web",
          body: "Shipped a standalone Next.js 16 website featuring 11 pixel-art habitats (4 desk spirits and 7 Avengers), opaque-pixel pointer hit testing on a 30 fps Canvas, ambient particles, and a persisted browser focus timer so visitors can meet the companions before installing.",
          tradeoff:
            "Public signed desktop installers (macOS notarization and Windows packaging) are still being finalized; the desktop app currently builds from source alongside the live interactive website.",
        },
      ],
      outcome:
        "Core desktop phases, motion system, single-instance handling, and macOS/Windows CI checks are merged on GitHub, and the interactive companion website is deployed live on Vercel.",
      metrics: [
        { value: "11", label: "pixel companions & habitats" },
        { value: "macOS + Win", label: "Tauri v2 & Rust" },
        { value: "0", label: "accounts or trackers" },
        { value: "4", label: "pocket tools" },
      ],
      gallery: [],
    },
    previewType: "landing",
    image: "/previews/bondex-buddy-landing-edbc58e43656.webp",
    logo: "/project-logos/bondex-buddy.webp",
  },
  {
    slug: "apsara-talent",
    relatedLab: "/labs/semantic-search",
    relatedPost: "rag-pgvector-postgres",
    group: "products",
    title: "Apsara Talent",
    description:
      "A recruitment platform for Cambodia — semantic matching between candidates and companies, a full hiring pipeline, chat, interviews, and an AI resume builder — on seven Nest.js services.",
    overview:
      "Two loops share one product: profiles and mutual interest that lead to a match, and a job pipeline from application to hire. A Nest.js gateway fronts six internal services over TCP on one PostgreSQL schema with pgvector, Redis, and Socket.IO, serving a Next.js web app and a Flutter mobile client. It runs on Railway, Neon, Cloudflare R2, and Vercel, with Prometheus and Grafana watching it and recovery times measured rather than assumed.",
    tags: [
      "TypeScript",
      "Next.js",
      "Nest.js",
      "Microservices",
      "PostgreSQL",
      "pgvector",
    ],
    category: "Web",
    domains: ["Recruitment"],
    tier: "production",
    year: "2025 – present",
    role: "Sole developer",
    featuredResult:
      "Restored the database in 3.7 seconds in a point-in-time recovery drill.",
    visibility: "public",
    links: [{ kind: "app", url: "https://talent.apsara.social" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "Apsara Talent has to support two different conversations: candidates and companies finding each other, and a company moving an applicant from application to offer. It needs both without blurring them — and it has to match people on meaning rather than exact keywords, because “Full Stack Development” and “Backend Developer” describe overlapping people.",
      constraints: [
        "Three roles: employees, companies, and administrators",
        "Matching (employee ↔ company) kept distinct from applying (employee ↔ job)",
        "One shared database schema across seven services",
        "English and Khmer, on web and mobile",
      ],
      decisions: [
        {
          title: "Matching on meaning, not keywords",
          body: "Recommendations combine weighted signals — career-scope similarity, skill overlap, and job-title similarity — with the semantic parts scored by pgvector cosine distance over an HNSW index, so related roles match even when they share no words.",
          tradeoff:
            "Not every profile has an embedding yet, so each semantic signal falls back to exact overlap — results stay sensible, just less forgiving, until the vector exists.",
        },
        {
          title: "Services that share a schema",
          body: "A gateway and six internal services — auth, users, jobs, chat, resumes, and notifications — talk over Nest.js TCP transport and share one PostgreSQL schema and one contracts library.",
          tradeoff:
            "The deployables are separate but the data is not: a change to a shared entity can touch several services at once, and the project map says so plainly rather than pretending otherwise.",
        },
        {
          title: "A load gate people can trust",
          body: "Every push runs a load phase against the readiness endpoint, which fans out to the database, Redis, and all six services. The p95 limit is 500 ms — about three times the worst of three measured runs.",
          tradeoff:
            "Concurrency was cut from 20 to 5 after runner contention failed a release at 3.3% errors. A flaky gate gets rerun until it passes and stops meaning anything.",
        },
        {
          title: "Recovery measured, not assumed",
          body: "Restoring the database from a Neon point-in-time branch is tested weekly and takes 3.7 seconds; rolling a single service back takes about two minutes, with a dry-run rollback planner in CI.",
          tradeoff:
            "The point-in-time window is one day, so anything noticed later depends on the nightly off-site dump — written down in the runbook rather than discovered during an incident.",
        },
      ],
      outcome:
        "Deployed across Railway, Neon, Cloudflare R2, and Vercel, with Prometheus, Alertmanager, and Grafana watching it and a runbook for the failures that have already happened once. Roughly 1,700 commits across the API, web, and mobile repositories since January 2025.",
      metrics: [
        { value: "3.7s", label: "verified database restore" },
        { value: "~2 min", label: "one-service rollback" },
        { value: "< 500ms", label: "p95 load gate" },
        { value: "7", label: "backend services" },
      ],
      gallery: [
        {
          src: "/projects/apsara-talent/login.webp",
          alt: "Apsara Talent sign-in page",
          caption: "Public sign-in page, captured from the running website.",
          sourceUrl: "https://talent.apsara.social/login",
          capturedAt: "2026-11-10",
        },
      ],
    },
    image: "/project-preview/apsara-talent.png",
    logo: "/project-logos/apsara-talent-at-512822149334.svg",
  },
  {
    slug: "apsara-assistant",
    relatedLab: "/labs/ai-agent",
    relatedPost: "background-jobs-idempotency-retries",
    group: "products",
    title: "Apsara Assistant",
    description:
      "An AI sales assistant for Cambodian shops — it answers customers on Messenger and Telegram from the seller's own catalogue, in Khmer, English, or romanized Khmer, and can take an order and a payment while the seller sleeps.",
    overview:
      "A FastAPI service on PostgreSQL 16 turns each Messenger or Telegram webhook into a queued job, answers from the seller's catalogue and shop details, and hands the thread back to the seller when it should. Postgres carries everything, including the durable job queue and the daily reply quotas. A Next.js back office gives the seller one inbox plus orders, inventory, and analytics, in Khmer or English.",
    tags: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "LLM APIs",
      "Next.js",
      "TypeScript",
    ],
    category: "Web",
    domains: ["AI"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "app", url: "https://assistant.apsara.social" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "Cambodian shops sell through Facebook Pages and Telegram, and customers message at all hours — in Khmer script, in English, or in Khmer typed in Latin letters, often mixed. A seller who is asleep loses the sale, and an assistant that answers in the wrong language, guesses a delivery fee, or converts a price wrongly does more harm than silence.",
      constraints: [
        "Khmer script, English, and romanized Khmer — decided per message",
        "Two currencies, at each shop's own exchange rate",
        "Many shops in one database, with no row-level security to fall back on",
        "Stripe is unavailable to Cambodian businesses, so payment QR codes work too",
      ],
      decisions: [
        {
          title: "Reply in the customer's own script",
          body: "Language is decided per message: Khmer in, Khmer out; English in, English out; romanized Khmer such as “tlai ponman” gets romanized Khmer back, casual like a shop owner on Messenger — and a mixed message gets a mixed reply.",
        },
        {
          title: "Prices written once, never converted by the model",
          body: "Every catalogue price reaches the model already written in both currencies at the shop's own rate — “4.00 USD (16,400 KHR)” — so it copies instead of calculating. A receipt paid in the other currency is checked against that rate within 3%, because banks apply their own.",
        },
        {
          title: "Don't guess — hand it to the seller",
          body: "With no delivery fee or policy on file, the assistant says it will check rather than inventing one, and flags the thread. The seller gets one Telegram alert per episode, not one per message, and a seller's reply pauses the assistant for twelve hours instead of silencing that thread for good.",
        },
        {
          title: "Receipts read before the seller is told",
          body: "A customer's payment photo goes to a vision model that returns amount, currency, and reference as strict JSON, judged against the order as a match, an amount mismatch, a different currency, a duplicate, not a receipt, or unreadable.",
          tradeoff:
            "The verdict is advice, not a decision: confirming payment stays the seller's tap, and receipt scans have their own daily ceiling because the customer decides how many photos arrive.",
        },
        {
          title: "Postgres does the queueing",
          body: "Webhook work is written to a job table and drained with SELECT … FOR UPDATE SKIP LOCKED, so a retried webhook or a restart never loses a reply, and daily reply quotas are an upsert on the same database — no separate queue or cache to run.",
          tradeoff:
            "The test suite needs a real PostgreSQL — SQLite cannot stand in — so it is slower to set up, but it tests the database the product actually runs on.",
        },
        {
          title: "Webhooks that don't start retry storms",
          body: "Messenger, Telegram, and Stripe webhooks are the only unauthenticated endpoints, each verified by a signature or a per-connection secret, and each answers 200 to anything it cannot use — a 4xx buys hours of retries rather than a fix. Stored page, bot, and Stripe credentials are encrypted at rest.",
        },
      ],
      metrics: [
        { value: "3", label: "languages & scripts" },
        { value: "2", label: "channels: Messenger, Telegram" },
        { value: "6", label: "receipt verdicts" },
        { value: "338", label: "backend tests" },
      ],
      gallery: [
        {
          src: "/projects/apsara-assistant/login.webp",
          alt: "Apsara Assistant sign-in page",
          caption: "Public sign-in page, captured from the running website.",
          sourceUrl: "https://assistant.apsara.social/login",
          capturedAt: "2026-11-10",
        },
      ],
    },
    image: "/project-preview/apsara-assistant.png",
    logo: "/project-logos/apsara-assistant.webp",
  },
  {
    slug: "apsara-agentic",
    relatedLab: "/labs/ai-agent",
    relatedPost: "structured-outputs-tool-calling-llms",
    group: "ai-data",
    title: "Apsara Agentic",
    description:
      "A local, bring-your-own-key coding agent for the terminal and desktop — it reads and edits a real repository, runs checks, and asks before every change. No Apsara server in the loop.",
    overview:
      "The model proposes; the CLI runtime owns permissions, execution, recovery, and state, while Apsara Agentic Desktop (Flutter) adds a native multi-pane workstation over JSON-RPC 2.0 stdio with Chat/Plan/Agent modes, Extended Thinking, split-pane diffs, an embedded WKWebView browser, Khmer localization, and MCP plugins. Written in Python (LiteLLM, MCP, Tree-sitter) and Flutter/Dart, with a bilingual Next.js site.",
    tags: ["Python", "Flutter", "Dart", "LiteLLM", "MCP", "Tree-sitter"],
    category: "CLI",
    domains: ["AI"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "site", url: "https://agentic.apsara.social" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "Most AI coding tools treat a repository as something to paste into a chat. The model's edits land without a clear moment where a person decides, nothing proves the change works, and a bad turn is hard to take back. For an agent to be trusted inside a real codebase, the hard part is not the model call — it is permissions, verification, and recovery.",
      constraints: [
        "Runs on the developer's machine with their own model key",
        "Never writes outside the chosen workspace",
        "No edit lands without a person approving the diff",
        "Python 3.10–3.14 on Linux and macOS, with Windows smoke tests, plus a Flutter desktop client over JSON-RPC stdio",
      ],
      decisions: [
        {
          title: "The CLI owns the loop, not the model",
          body: "The model proposes actions; the runtime decides what runs. Built-in file paths resolve beneath the workspace root, Plan mode enforces read-only planning before edits, shell commands are off by default and checked against an allowlist at every stage of a pipe, and MCP tools that look like they change external state need approval.",
          tradeoff:
            "An approved command still runs with the user's own permissions — the allowlist is a guardrail, not an operating-system sandbox, and the docs say so rather than implying otherwise.",
        },
        {
          title: "Keep the desktop workstation thin over JSON-RPC stdio",
          body: "Apsara Agentic Desktop (Flutter) contains no LLM orchestration logic of its own: it renders Chat/Plan/Agent turns, Extended Thinking, split-pane artifacts, provider keys, and approvals while speaking newline-delimited JSON-RPC 2.0 over stdio to `apsara serve --stdio`.",
        },
        {
          title: "Every change can be undone",
          body: "Each file mutation is checkpointed before it happens, and every agent turn owns an atomic checkpoint, so /undo reverses one edit and /undo-turn reverses everything a turn touched — including turns that were interrupted halfway.",
          tradeoff:
            "Before a command runs, the workspace is snapshotted up to a 100 MB ceiling, trading disk and time for recoverability on large repositories.",
        },
        {
          title: "Done means verified",
          body: "The agent must attempt a baseline check before its first edit, and only a passing full run of the project's own tests completes a change — an unrelated successful command never counts. Multi-file changes then get a separate, tool-free critic review of the diff.",
        },
        {
          title: "Evaluated like software",
          body: "A benchmark harness scores recorded runs out of 100 — half of that for the repository's independent verification passing — and fails any run that edits files outside the allowed set, so rewriting a test cannot turn a broken fix into a pass. CI re-scores saved runs offline without spending tokens.",
        },
      ],
      outcome:
        "Actively shipping CLI alpha 0.1.0a2 (with Plan mode and RPC provider key management) alongside Apsara Agentic Desktop 0.1.0 (Flutter workstation with Extended Thinking, split-pane diffs, built-in browser, and Khmer i18n) and the redesigned bilingual landing site at agentic.apsara.social.",
      metrics: [
        { value: "0.1.0a2", label: "CLI alpha · Dec 2026" },
        { value: "Desktop 0.1.0", label: "Flutter + JSON-RPC stdio" },
        { value: "424+", label: "automated tests" },
        { value: "0", label: "servers in the loop" },
      ],
      gallery: [
        {
          src: "/projects/apsara-agentic/install.webp",
          alt: "Apsara Agentic installation guide",
          caption:
            "Public installation guide. This is documentation, not a terminal session.",
          sourceUrl: "https://agentic.apsara.social/install",
          capturedAt: "2026-11-10",
        },
      ],
    },
    image: "/project-preview/apsara-agentic.png",
    logo: "/project-logos/apsara-agentic.webp",
  },
  {
    slug: "apsara-elearning",
    group: "products",
    title: "Apsara Elearning",
    description:
      "A bilingual learning platform for Cambodian students from Grade 1 to university, with Apsara AI — a tutor that explains in Khmer, grounded in the lesson the student is on.",
    overview:
      "Courses follow the national structure — grade and subject for Grades 1–12, faculty and major for university — down to modules, lessons, quizzes, interactive coding sandboxes (JavaScript, Tailwind CSS, React with a live component map, and an interactive Git simulator), and Judge0-graded challenges. Two Nest.js gateways sit over six services on RabbitMQ with PostgreSQL and Drizzle, behind a Next.js BFF proxy, while the tutor routes through Claude, OpenAI, Gemini, or DeepSeek.",
    tags: [
      "TypeScript",
      "Next.js",
      "Nest.js",
      "RabbitMQ",
      "PostgreSQL",
      "LLM APIs",
    ],
    category: "Web",
    domains: ["AI", "Education"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "app", url: "https://elearning.apsara.social" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "Most good material for Math, Physics, and Chemistry exists in English, which puts it furthest from the Cambodian students who need it most. The gap is language, not content — and a tutor that closes it has to know where the student is, because a Grade 7 student and a university student need different answers to the same question.",
      constraints: [
        "Grades 1–12 on the national curriculum, plus university by faculty and major",
        "Khmer by default, English when the student writes in English",
        "Maths that renders anywhere, without a LaTeX engine",
        "Guide students to answers rather than handing them over",
      ],
      decisions: [
        {
          title: "A tutor grounded in the lesson",
          body: "Every question goes to the tutor with the student's current lesson, subject, and grade — named in both English and Khmer — so the answer is pitched at the right level and stays on the coursework.",
        },
        {
          title: "Khmer first, textbook terms intact",
          body: "The tutor replies in the language the student writes in, defaulting to Khmer, but keeps scientific terms in English where the textbook does and adds the Khmer alongside. Maths is written in Unicode — ², √, π, Σ — instead of LaTeX, so it reads the same on every device.",
        },
        {
          title: "One gateway, several model providers",
          body: "Model calls go through a provider gateway with Anthropic, OpenAI, Gemini, DeepSeek, and OpenAI-compatible adapters, so the tutor is not tied to one vendor's pricing or availability.",
        },
        {
          title: "Hands-on sandboxes inside technical lessons",
          body: "Technical tracks embed interactive lesson workspaces directly alongside explanations — including JavaScript, Tailwind CSS, a React editor with a live component map, and an interactive Git simulator — so students practice without leaving the lesson.",
        },
      ],
      metrics: [
        { value: "1–12", label: "grades, plus university" },
        { value: "6", label: "backend services" },
        { value: "5", label: "AI provider adapters" },
      ],
      gallery: [
        {
          src: "/projects/apsara-elearning/login.webp",
          alt: "Apsara Elearning sign-in page",
          caption: "Public sign-in page, captured from the running website.",
          sourceUrl: "https://elearning.apsara.social/login",
          capturedAt: "2026-11-10",
        },
      ],
    },
    image: "/project-preview/apsara-elearning.png",
    logo: "/project-logos/apsara-elearning.webp",
  },
  {
    slug: "apsara-wallet",
    relatedLab: "/labs/document-intelligence",
    group: "products",
    title: "Apsara Wallet",
    description:
      "A personal finance app for Cambodia — wallets in riel and dollars, receipt scanning on the phone, budgets, savings goals, and spending insights, in Khmer and English.",
    overview:
      "Cambodia runs on two currencies at once, so the ledger stores every amount in riel and derives the dollar figure at the live exchange rate, rather than keeping two balances that can drift apart. Receipts are read on the phone by Apple Vision and ML Kit. A Flutter app for iOS and Android sits on a Nest.js API with PostgreSQL and Drizzle, whose test suite enforces the ledger's rules and keeps every user's data walled off from every other's.",
    tags: [
      "Flutter",
      "Dart",
      "Nest.js",
      "PostgreSQL",
      "Drizzle ORM",
      "Riverpod",
    ],
    category: "Mobile",
    domains: ["Fintech"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "app", url: "https://wallet.apsara.social" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "In Cambodia people earn, spend, and save in riel and dollars, often in the same day. Most finance apps make one currency primary and treat the other as an afterthought — and the record of where the money went is still a paper receipt.",
      constraints: [
        "Riel and dollars in one ledger, without balances drifting apart",
        "Receipts read on the phone, not uploaded",
        "Still readable when the connection drops",
        "Khmer and English throughout, on iOS and Android",
      ],
      decisions: [
        {
          title: "Riel is the ledger's only unit",
          body: "Every amount is stored as whole riel, and the dollar figure is derived at the live exchange rate whenever it is shown. Each wallet has one balance, so a transfer or a deleted transaction can never leave a riel column and a dollar column disagreeing.",
          tradeoff:
            "Dollar figures move with the rate. The API caches it for six hours and falls back to a pegged 4,100 when the provider is down, so a USD view is an estimate, not a record.",
        },
        {
          title: "Receipt OCR on the device",
          body: "Text recognition runs natively — Apple Vision on iOS, ML Kit on Android — over a platform channel, while the parsing heuristics stay in pure Dart so one set of unit tests covers both platforms.",
          tradeoff:
            "Two native integrations to maintain instead of one cloud OCR call, and recognition is only as good as each platform's on-device model.",
        },
        {
          title: "Last good data, not a blank screen",
          body: "Each data screen caches its most recent successful response. When the network drops, the app shows that snapshot under an offline banner instead of an error, and the exchange rate keeps its own cached copy so totals still render.",
          tradeoff:
            "Offline is read-only — adding a transaction needs a connection, which keeps the server as the ledger's single source of truth.",
        },
        {
          title: "The ledger's rules live in tests",
          body: "Unit specs assert on the real SQL each service binds — which wallet moved, by what signed amount, inside which transaction — and an end-to-end suite checks that every protected route rejects a missing token and that one user's data is invisible to another.",
        },
      ],
      outcome:
        "Version 1.0.0 is release-ready with a refreshed mobile interface, retry-safe ledger saves, duplicate device-only receipt protection, and an updated bilingual landing site with animated phone previews. CI builds Android and iOS on every pull request and gates changes on the API end-to-end suite; store listings are prepared in English and Khmer.",
      metrics: [
        { value: "KHR + USD", label: "one ledger" },
        { value: "iOS & Android", label: "one Flutter codebase" },
        { value: "EN + ខ្មែរ", label: "fully localised" },
        { value: "v1.0.0", label: "release-ready" },
      ],
      gallery: [],
    },
    image: "/project-preview/apsara-wallet.png",
    logo: "/project-logos/apsara-wallet.webp",
  },
  {
    slug: "romlerk",
    group: "products",
    title: "Romlerk",
    description:
      "A Flutter to-do and notes app with an AI assistant that helps turn everyday thoughts into tasks and reminders.",
    overview:
      "Romlerk brings notes and to-dos into one mobile space. Its AI assistant helps shape a thought into an actionable task or reminder. The iOS and Android apps are coming soon.",
    tags: ["Flutter", "Dart"],
    category: "Mobile",
    domains: ["Productivity", "AI"],
    year: null,
    role: null,
    visibility: "public",
    links: [],
    image: "/project-preview/romlerk.png",
    logo: "/project-logos/romlerk.webp",
  },
  {
    slug: "pdfflow",
    group: "developer-tools",
    title: "PDFFlow",
    description:
      "Private PDF tools that forget you were here — merge, split, compress, convert, protect, and watermark documents with no account, no tracking, and files deleted within 30 minutes.",
    overview:
      "Thirteen tools for PDFs, images, and Office files, built around one promise: upload, do the job, download, and leave no footprint. A Nuxt 4 front end talks to a stateless FastAPI service; Celery workers do the CPU-heavy work with PyMuPDF, pypdf, Pillow, and LibreOffice; Redis carries both the job queue and live progress; and PostgreSQL holds metadata only — never document contents. Runs on Railway.",
    tags: ["TypeScript", "Nuxt", "FastAPI", "Celery", "Redis", "PostgreSQL"],
    category: "Web",
    domains: ["Productivity"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "Most online document tools ask for an account, track how they are used, or leave people wondering where their files went. PDFlow's promise is narrower and harder: accept files from anonymous strangers on the public internet, run third-party parsers over them, hand back a result — and keep nothing.",
      constraints: [
        "No accounts, cookies, analytics, or trackers",
        "No permanent storage — results expire within 30 minutes",
        "Every upload treated as hostile",
        "CPU-heavy work that can take minutes per job",
      ],
      decisions: [
        {
          title: "Deletion with a safety net",
          body: "Inputs are deleted the moment a job ends, success or failure; a sweep every five minutes removes expired results; and an orphan pass deletes anything on disk older than twice the lifetime, whatever the database says — because one deletion path is a single point of failure.",
        },
        {
          title: "Uploads treated as hostile",
          body: "Each file's magic bytes are checked against its extension, size is enforced while the bytes stream in rather than trusted from Content-Length, and the uploaded filename never reaches the disk — files are stored under random UUIDs, with every path verified to stay inside the storage bucket.",
        },
        {
          title: "No accounts, on purpose",
          body: "Identity is a random job UUID held only in browser memory — a reload genuinely starts over — and rate limits key on IP at both Nginx and the app.",
          tradeoff:
            "With no accounts, a download link is a bearer capability: anyone holding the job's UUID within its 30 minutes can fetch the result. The mitigation is entropy and a short lifetime, not access control — and the security notes say so plainly.",
        },
        {
          title: "Progress over Redis pub/sub",
          body: "Workers publish progress to a Redis channel, and whichever API process holds the browser's server-sent-event stream relays it, with the last event cached so a job that finishes before the browser subscribes still reports. Nginx buffering is off on that route — otherwise the browser sees nothing, then everything.",
        },
        {
          title: "Workers that survive a crash",
          body: "Tasks are acknowledged late and check their own status first, so a job redelivered after a worker dies never redoes finished work; each worker takes one task at a time so CPU-bound jobs don't queue behind a busy one; and soft and hard time limits turn a runaway job into a clear message.",
        },
        {
          title: "Passwords used once",
          body: "For Protect and Unlock, the document password waits in Redis only until the worker reads it once, then it is deleted — and Redis persistence is switched off in production so it never reaches disk.",
        },
      ],
      outcome:
        "Thirteen working tools, deployed on Railway as four services — frontend, backend, PostgreSQL, and Redis — with 149 backend tests running in CI.",
      metrics: [
        { value: "13", label: "working tools" },
        { value: "≤ 30 min", label: "result lifetime" },
        { value: "0", label: "accounts or trackers" },
        { value: "149", label: "backend tests" },
      ],
      gallery: [],
    },
    image: "/previews/pdfflow.webp",
    logo: "/project-logos/pdfflow.webp",
  },
  {
    slug: "reahu-generator",
    group: "developer-tools",
    title: "Reahu Generator",
    description:
      "A GitHub profile README builder — compose a profile from 17 blocks or 12 templates, preview it exactly as GitHub will render it, and export the Markdown. No account, no backend.",
    overview:
      "A Reahu document is an ordered array of typed blocks, rendered to Markdown by a pipeline that never imports Vue — so the part that matters can be tested on its own. The builder keeps the editor and a GitHub-style preview side by side, with undo, redo, autosave, and share links that carry the whole document in the URL. Built with Nuxt 4, Vue 3, and TypeScript, and deployed on Vercel.",
    tags: ["TypeScript", "Nuxt", "Vue", "Tailwind CSS"],
    category: "Web",
    domains: ["Developer Tools"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "app", url: "https://reahu.bondeth.site" }],
    // Sourced from the project's own repositories (READMEs, docs, tests, and
    // code). Every figure below is measured or counted there — re-check it
    // against the repo before changing it.
    caseStudy: {
      problem:
        "A memorable GitHub profile README takes hours of copying snippets, fixing broken image URLs, and pushing again and again just to see how GitHub renders it. Reahu turns that into a visual workflow — without asking anyone for an account or storing their draft.",
      constraints: [
        "No account, database, or cloud drafts",
        "The preview has to match what GitHub actually renders",
        "A shared link can carry a document someone else wrote",
        "Adding a block shouldn't mean touching the whole app",
      ],
      decisions: [
        {
          title: "Documents are data; renderers are pure",
          body: "A profile is an ordered array of typed blocks, and each block type has a pure renderer that turns its props into Markdown. The render core and configuration never import Vue, so the Markdown pipeline is tested without the interface.",
        },
        {
          title: "Sharing without a server",
          body: "A share link compresses the whole document into the URL fragment, which browsers never send to the server — so sharing needs no storage at all.",
          tradeoff:
            "A link can carry a document someone else wrote, so the preview sanitizes everything it renders, and oversized or malformed payloads are rejected before they load.",
        },
        {
          title: "The type system enforces completeness",
          body: "Adding a block means adding its props, a renderer, a definition, and an editor — and type-checking fails if any block is missing from the renderer registry or the palette, so a half-added block cannot ship.",
        },
        {
          title: "Drafts that survive new versions",
          body: "Saved and shared documents are validated on load: properties added in newer versions are filled in with defaults, unknown ones are dropped, and the builder keeps working when browser storage is blocked.",
        },
      ],
      metrics: [
        { value: "17", label: "blocks" },
        { value: "12", label: "templates" },
        { value: "~200", label: "tech-stack icons" },
        { value: "50", label: "social platforms" },
      ],
      gallery: [
        {
          src: "/projects/reahu-generator/builder-live.webp",
          alt: "Reahu Generator builder page",
          caption: "Public builder, captured from the running website.",
          sourceUrl: "https://reahu.bondeth.site/build",
          capturedAt: "2026-11-10",
        },
      ],
    },
    image: "/previews/reahu-generator.webp",
    logo: "/project-logos/reahu-generator.webp",
  },
  {
    slug: "bondeth-world",
    group: "games-3d",
    title: "Bondeth World",
    description:
      "My portfolio as a place — a floating cartoon island in the browser with interactive project galleries, an AI portal, and a BMW M4 you can drive.",
    overview:
      "A 3D world is a heavy first impression, so the site never makes anyone wait for it: the about, skills, and project pages are browsable while the scene is still loading, and the island arrives on top of content that already works. Built with React and Three.js, bundled with Vite.",
    tags: ["React", "TypeScript", "Three.js", "React Three Fiber", "Vite"],
    category: "Web",
    domains: ["3D", "Creative"],
    tier: "production",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [{ kind: "app", url: "https://3d.bondeth.dev" }],
    image: "/previews/bondeth-world-island.webp",
    logo: "/project-logos/bondeth-world.webp",
  },
  {
    slug: "francotech-interaction-screen",
    group: "public-sector",
    title: "FrancoTech Interactive Screen",
    description:
      "An interactive pavilion touchscreen built with DEBC and Techo Startup Center (MEF) for FrancoTech at the 20th Francophonie Summit in Phnom Penh, showcasing Cambodia's digital economy ecosystem in Khmer and French.",
    overview:
      "Built solo as a Flutter Web (CanvasKit) kiosk application for large pavilion touchscreens and podium laptops. Visitors start from a trilingual welcome splash and explore an isometric Digital Economy hub surrounded by five interactive pillars, a guided 4-step ecosystem walkthrough, an embedded video player, QR modal, and instant Khmer/French language switching.",
    tags: ["Flutter", "Dart", "CanvasKit", "Vercel"],
    category: "Web",
    domains: ["GovTech", "Creative"],
    tier: "production",
    year: "2026",
    role: "Sole developer, DEBC (in collaboration with TSC, MEF)",
    visibility: "limited",
    links: [
      { kind: "app", url: "https://francotech-interaction-screen.vercel.app/" },
    ],
    caseStudy: {
      problem:
        "Presenting Cambodia's national digital economy strategy at FrancoTech during the 20th Francophonie Summit required an interactive display that delegates and visiting leaders could explore directly on a large booth screen without waiting for a static slide presentation.",
      constraints: [
        "Built and delivered solo under DEBC in collaboration with Techo Startup Center (TSC), MEF",
        "Must run smoothly on large wall-mounted pavilion touchscreens and podium laptops",
        "Live Khmer and French language switching for Francophonie delegations, with a trilingual welcome prompt",
        "Public-facing overview only, clear enough to follow during rapid VIP walkthroughs",
      ],
      decisions: [
        {
          title: "Hub-and-spoke layout built for touch walkthroughs",
          body: "Organized the screen around a central isometric hub leading into a 4-step Digital Economy journey, flanked by five dedicated ecosystem pillars — Support Digital Platforms, Policies & Strategies, Monitoring & Evaluation, Digital Business Promotion, and Infrastructure — plus a quick video player and QR code modal.",
        },
        {
          title:
            "Flutter Web (CanvasKit) for consistent large-screen rendering",
          body: "Used Flutter Web with the CanvasKit renderer, bundled Khmer and Latin fonts (Kantumruy Pro, Moul, and Outfit), and a looping background video layer so animations, spacing, and Khmer script render identically across booth displays and browser kiosks.",
          tradeoff:
            "CanvasKit carries a heavier initial bundle than plain HTML/CSS, which is an acceptable trade-off for a dedicated exhibition kiosk that stays loaded on screen all day.",
        },
        {
          title: "Instant Khmer & French switching without reload",
          body: "Structured kiosk copy in bundled localized JSON assets wired to header flag toggles, allowing presenters and delegates to switch between Khmer and French mid-demonstration without losing their place.",
        },
      ],
      outcome:
        "Deployed live at the Cambodia Digital Economy Pavilion for FrancoTech during the 20th Francophonie Summit in Phnom Penh (November 2026), where it was showcased on the pavilion touchscreen and demo podiums during visits by high-level leaders and delegations from Cambodia, France, and Vietnam.",
      metrics: [
        { value: "5", label: "ecosystem pillars" },
        { value: "KH · FR", label: "live language toggle" },
        { value: "20th Summit", label: "Francophonie, Phnom Penh" },
        { value: "Sole dev", label: "DEBC × TSC (MEF)" },
      ],
      gallery: [],
    },
    previewType: "landing",
    image: "/previews/francotech-interaction-screen-landing-79e0e1cbf2dc.webp",
    logo: "/project-logos/francotech-interaction-screen.webp",
  },
  {
    slug: "debc-website",
    group: "public-sector",
    title: "DEBC Website",
    description:
      "The official website of Cambodia's Digital Economy and Business Committee, publishing policy, news, and government services.",
    overview:
      "The public site gives visitors one place to find the committee’s policy publications, announcements, digital products, and services.",
    tags: ["Next.js"],
    category: "Web",
    domains: ["GovTech"],
    tier: "production",
    year: "2025 – present",
    role: "Software Engineer, Digital Economy and Business Committee",
    visibility: "limited",
    links: [{ kind: "app", url: "https://digitaleconomy.gov.kh/?lang=kh" }],
    image: "/previews/debc-website.webp",
    logo: "/project-logos/debc-website.webp",
  },
  {
    slug: "informal-economy",
    group: "public-sector",
    title: "Informal Economy",
    description:
      "A national registration platform for Cambodia's informal economy workers, built with the Ministry of Economy and Finance.",
    overview:
      "The public portal explains eligibility, registration, and support in Khmer, with guidance and an entry point for workers starting registration on a phone.",
    tags: ["Next.js"],
    category: "Web",
    domains: ["GovTech"],
    tier: "production",
    year: "2025 – present",
    role: "Software Engineer, Digital Economy and Business Committee",
    visibility: "limited",
    links: [{ kind: "app", url: "https://informal.digitaleconomy.gov.kh/km" }],
    image: "/previews/informal-economy.webp",
    logo: "/project-logos/informal-economy.webp",
  },
  {
    slug: "cambodia-investment-platform",
    group: "public-sector",
    title: "Cambodia Investment Platform",
    description:
      "The landing site for Cambodia Investment Platform, connecting startups, MSMEs, investors, and the public to digital financing.",
    overview:
      "The public landing page explains how the financing platform works, who it serves, and where founders, small businesses, and investors can start.",
    tags: ["Next.js"],
    category: "Web",
    domains: ["GovTech", "Fintech"],
    tier: "production",
    // TODO(bondeth): fill these in — both render only when set.
    year: null,
    role: null,
    visibility: "limited",
    links: [
      { kind: "app", url: "https://edf-cip-website-dev.intechdevkh.com/en" },
    ],
    image: "/previews/cambodia-investment-platform.webp",
    logo: "/project-logos/cambodia-investment-platform.webp",
  },
  {
    slug: "code-hub",
    group: "products",
    title: "Code Hub",
    description:
      "A developer community platform from my freelance years, with Google, Facebook, and GitHub SSO for discovering and sharing projects.",
    overview:
      "Three SSO providers was the actual build: each returns a different shape of profile, and reconciling them into one account without duplicating a user who signs in a second way through a different provider is most of the work in a social login flow. React on the front, Nest.js API, PostgreSQL for accounts and projects, Firebase alongside for auth plumbing, containerised with Docker.",
    tags: ["React", "Vite", "TypeScript", "Nest.js", "PostgreSQL", "Firebase"],
    category: "Web",
    domains: ["Community"],
    tier: "production",
    year: "2023 – 2024",
    role: "Developer, freelance team",
    visibility: "public",
    links: [{ kind: "app", url: "https://codehub-bondeth.netlify.app/signin" }],
    image: "/previews/codehub.webp",
    logo: "/project-logos/code-hub.webp",
  },
  {
    slug: "apple-clone",
    group: "practice",
    title: "Apple Clone",
    description:
      "A front-end rebuild of Apple's product pages — full-screen model showcases, scroll-driven sections, and navigation.",
    overview:
      "Practice work. The interesting constraint in Apple's layouts is that scroll position drives the content rather than merely moving past it, which is a different implementation problem from a static page and the reason this was worth rebuilding. The implementation uses Next.js, TypeScript, and Tailwind CSS.",
    tags: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    category: "Web",
    domains: ["Frontend"],
    tier: "practice",
    year: "2026",
    role: "Sole developer",
    visibility: "public",
    links: [
      { kind: "app", url: "https://apple-bondeth.vercel.app" },
      { kind: "repo", url: "https://github.com/RithyBondeth/Next-Apple-Clone" },
    ],
    image: "/previews/apple-clone.webp",
    logo: "/project-logos/apple-clone.webp",
  },
  {
    slug: "tesla-clone",
    group: "practice",
    title: "Tesla Clone",
    description:
      "A front-end rebuild of Tesla's site — full-screen model showcases, smooth scroll sections, and navigation.",
    overview:
      "Practice work, built alongside the Apple rebuild to compare how two companies solve the same full-bleed product page differently. React, TypeScript, and Tailwind on Vercel.",
    tags: ["React", "TypeScript", "Tailwind CSS"],
    category: "Web",
    domains: ["Frontend"],
    tier: "practice",
    // TODO(bondeth): fill these in — both render only when set.
    year: null,
    role: null,
    visibility: "public",
    links: [{ kind: "app", url: "https://tesla-bondeth.vercel.app" }],
    image: "/previews/tesla-clone.webp",
    logo: "/project-logos/tesla-clone.webp",
  },
  {
    slug: "sabynews-clone",
    group: "practice",
    title: "Sabay News Clone",
    description:
      "A pixel-faithful rebuild of the Sabay News portal — dense Khmer-language grids and category navigation.",
    overview:
      "Practice work, and a harder layout problem than it looks: Khmer sets at a different line height to Latin, so a news grid tuned on English copy breaks the moment real headlines go into it. The implementation uses React and styled-components.",
    tags: ["React", "TypeScript", "styled-components"],
    category: "Web",
    domains: ["Frontend", "Media"],
    tier: "practice",
    // TODO(bondeth): fill these in — both render only when set.
    year: null,
    role: null,
    visibility: "public",
    links: [],
    image: "/previews/sabynews-clone.webp",
    logo: "/project-logos/sabynews-clone-black-40b7a851bfc6.webp",
  },
  {
    slug: "bondeth-vlog",
    group: "practice",
    title: "Bondeth Vlog",
    description:
      "My first personal site — blog posts, projects, and skills behind an animated 3D logo.",
    overview:
      "Early work, kept here as a marker of where the current site started. React, TypeScript, and Tailwind on Vercel.",
    tags: ["React", "TypeScript", "Tailwind CSS"],
    category: "Web",
    domains: ["Portfolio", "Media"],
    tier: "practice",
    // TODO(bondeth): fill these in — both render only when set.
    year: null,
    role: null,
    visibility: "public",
    links: [{ kind: "app", url: "https://bondeth-blog.vercel.app" }],
    image: "/previews/bondeth-vlog.webp",
    logo: "/project-logos/bondeth-vlog.webp",
  },
];
