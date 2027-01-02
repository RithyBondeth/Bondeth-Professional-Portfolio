import type { Project } from "@/features/portfolio/domain";

export const recentProjects: Project[] = [
  {
    slug: "askdb",
    relatedLab: "/labs/llm-evals",
    relatedPost: "designing-llm-evals-that-catch-regressions",
    group: "ai-data",
    title: "AskDB",
    featuredResult:
      "Built a repeatable evaluation using 35 questions against the Chinook database.",
    description:
      "An AI agent that answers plain-language questions about your data with validated, read-only SQL, tables, and charts.",
    overview:
      "AskDB checks generated queries with SQLGlot and runs them in a read-only database session. Validation and execution errors can trigger a repair, with each attempt visible to the user. An execution-accuracy evaluation harness checks whether the queries return the expected results.",
    tags: ["Python", "FastAPI", "Next.js", "TypeScript", "SQLGlot"],
    category: "Web",
    domains: ["AI", "Developer Tools"],
    // Evidence and source revisions are recorded in docs/project-catalog.md.
    caseStudy: {
      problem:
        "Asking a database a plain-language question is only useful if the generated SQL can be inspected and run within clear limits. A plausible query can still change data, fail on a join, or return the wrong answer. AskDB makes those boundaries and failures visible instead of presenting model output as a finished result.",
      constraints: [
        "Generated and manually edited SQL must pass the same read-only checks",
        "Queries need execution timeouts and a cap on returned rows",
        "Hosted and local models must use the same validation and execution pipeline",
      ],
      decisions: [
        {
          title: "Enforce read-only access at two layers",
          body: "SQLGlot parses each response and rejects multiple statements, writes, and schema changes. SQLite connections open in read-only mode; PostgreSQL sessions set read-only transactions. SQL edited in the interface goes through the same checks.",
          tradeoff:
            "Read-only access prevents writes, but does not decide which data a user should see. PostgreSQL still needs a dedicated role with appropriately limited read permissions.",
        },
        {
          title: "Make failed attempts inspectable",
          body: "Validation and database errors go back to the model with the failed SQL, with two repairs allowed by default. Streamed events expose progress and attempts, so a user can see how an answer was reached or why it failed. Blocked statements are never executed.",
        },
        {
          title: "Evaluate returned data, not SQL wording",
          body: "The evaluation harness compares the rows returned by generated SQL with those returned by reference queries. It exercises the same pipeline as the API and command line, so different query formulations can be accepted when they produce equivalent results.",
          tradeoff:
            "The bundled evaluation covers 35 Chinook questions. It provides a repeatable check on that dataset, not evidence of accuracy across arbitrary business databases.",
        },
      ],
      metrics: [
        { value: "35", label: "Chinook evaluation questions" },
        { value: "2", label: "read-only enforcement layers" },
        { value: "2", label: "repair attempts allowed by default" },
      ],
      outcome:
        "The implemented workflow takes a question through schema selection, SQL generation, validation, execution, and table or chart presentation. Users can inspect attempts, edit and rerun SQL, ask follow-up questions, and upload SQLite or CSV data. The repository includes an evaluation harness; comparative model accuracy has not yet been published.",
    },
    visibility: "public",
    links: [
      { kind: "site", url: "https://askdb.bondeth.site" },
      { kind: "repo", url: "https://github.com/RithyBondeth/AskDB" },
    ],
    previewType: "landing",
    image: "/previews/askdb-landing-0a1aad5c66b0.webp",
    logo: "/project-logos/askdb.webp",
  },
  {
    slug: "cambodia-3d-map",
    group: "games-3d",
    title: "Cambodia 3D Map",
    description:
      "An interactive 3D map of Cambodia with real terrain, hand-modeled Khmer landmarks, and turn-by-turn navigation.",
    overview:
      "MapLibre renders terrain and OpenStreetMap building footprints, with custom 3D models for Angkor Wat and Independence Monument. Navigation follows the phone’s GPS and switches to a chase camera with route arrows and voice guidance.",
    tags: [
      "MapLibre GL JS",
      "Three.js",
      "Next.js",
      "TypeScript",
      "OpenStreetMap",
    ],
    category: "Web",
    domains: ["3D", "Maps"],
    caseStudy: {
      problem:
        "A useful 3D map of Cambodia needs to help people recognize places and follow a route on a phone. Detailed landmarks alone are not enough: the experience also has to work with incomplete building data, mobile rendering limits, and the location capabilities a browser actually provides.",
      constraints: [
        "Keep the 3D experience practical for mid-range Android phones",
        "Work with OpenStreetMap coverage and estimated building heights",
        "Browser GPS requires HTTPS and an open, visible tab",
      ],
      decisions: [
        {
          title: "Combine broad coverage with specific landmarks",
          body: "MapLibre renders terrain and extruded OpenStreetMap buildings, while custom Three.js models add Angkor Wat and Independence Monument. This gives the map a countrywide base without hand-modeling every building.",
          tradeoff:
            "Missing building heights use estimates. The result is a stylized map, and prominent towers still need height verification.",
        },
        {
          title: "Share one navigation engine with the route preview",
          body: "Live navigation uses GPS for route snapping, rerouting, voice prompts, and a following 3D camera. The desktop preview feeds simulated GPS into the same engine, making the navigation behavior explorable without taking a phone onto the road.",
        },
        {
          title: "Use open services and state their limits",
          body: "Place search uses Photon and routing uses the OSRM public demo server. This keeps development independent of paid map keys while supporting route planning and turn-by-turn guidance.",
          tradeoff:
            "The demo routing service needs replacing before a production launch. Live traffic and background navigation are outside the current implementation.",
        },
      ],
      outcome:
        "The project implements a browser map with terrain, recognizable Cambodian landmarks, place search, route previews, and foreground GPS navigation. The next production steps are replacing the demo routing service, verifying building heights, and testing on mid-range Android devices.",
    },
    visibility: "public",
    links: [
      { kind: "repo", url: "https://github.com/RithyBondeth/Cambodia-3D-Map" },
    ],
    previewType: "landing",
    image: "/previews/cambodia-3d-map-landing-991f08f83023.webp",
    logo: "/project-logos/cambodia-3d-map.webp",
  },
  {
    slug: "bondeth-studio",
    group: "developer-tools",
    title: "Bondeth Studio",
    description:
      "A video production toolkit that turns an idea into scripts, narration, and captioned explainer videos.",
    overview:
      "Claude plans and scripts the series, ElevenLabs returns narration with word timings, and Remotion renders vertical or landscape MP4s. Each stage writes editable JSON so a creator can review and revise the plan or scenes before rendering.",
    tags: ["Remotion", "React", "TypeScript", "Claude", "ElevenLabs"],
    category: "Web",
    domains: ["AI", "Developer Tools"],
    role: "Creator and developer",
    featuredResult:
      "One editable video spec exports captioned MP4s in 9:16 and 16:9.",
    caseStudy: {
      problem:
        "Making an explainer video means coordinating a content plan, a script, narration, captions, and a render. If those stages form one opaque generation step, correcting a scene means losing control over the rest. Bondeth Studio gives creators an editable path from an idea to a finished video.",
      constraints: [
        "Plans and scenes must remain editable between generation stages",
        "Caption timing must follow the recorded narration",
        "The same video specification must support vertical and landscape exports",
      ],
      decisions: [
        {
          title: "Save editable artifacts between stages",
          body: "Plans and video specifications are stored as structured JSON. The editor updates those files, and generated replies are checked against the expected schema. Creators can revise a script or scene before recording narration or rendering, with manual alternatives to AI writing.",
        },
        {
          title: "Reuse narration that has not changed",
          body: "Audio filenames include a hash of the narration, voice, voice settings, and model. The pipeline reuses existing files for unchanged scenes and records the scenes that need new audio. Word timings returned with narration drive the captions.",
          tradeoff:
            "Creators who record their own voice keep control of those files: the pipeline does not automatically replace a personal recording when its script changes.",
        },
        {
          title: "Render both formats from the same specification",
          body: "React scene components and Remotion turn the edited specification into captioned MP4s in 9:16 and 16:9. Visual snapshot checks cover scene layouts and transitions in both formats, alongside a short test render in CI.",
          tradeoff:
            "Rendering uses the creator’s computer or server, so export capacity depends on the machine running the studio.",
        },
      ],
      outcome:
        "The implemented studio supports planning, scene editing with a live preview, narration, captioned exports, and downloadable publishing bundles. Its browser editor and command-line pipeline use the same project files, letting creators review and revise the work at each stage.",
    },
    visibility: "public",
    links: [
      {
        kind: "repo",
        url: "https://github.com/RithyBondeth/Bondeth-Content-Studio",
      },
    ],
    previewType: "landing",
    image: "/previews/bondeth-studio-landing-085380f500fe.webp",
    logo: "/project-logos/bondeth-studio.webp",
  },
  {
    slug: "the-ghost-debt",
    group: "games-3d",
    title: "The Ghost Debt (បំណុលខ្មោច)",
    description:
      "A first-person survival horror game set in Cambodia, 1932 — playable in the browser on WebGPU with Khmer voice acting and bilingual subtitles.",
    overview:
      "Follows Sora from her Phnom Penh studio along a rainy road to Kampong Speu to keep watch over Uncle Sok's funeral and uncover an unpaid promise made to a guardian spirit in 1910. Built with Babylon.js, WebGPU, and TypeScript, featuring a fuel-limited kerosene lamp with dark adaptation, an in-world satchel and notebook, action-triggered hauntings, and portable browser save codes.",
    tags: ["Babylon.js", "WebGPU", "TypeScript", "Vite"],
    category: "Web",
    domains: ["Games", "3D"],
    tier: "production",
    year: "2026",
    role: "Creator and developer",
    featuredResult:
      "Episode I playable end-to-end in the browser on WebGPU with Khmer voice acting.",
    visibility: "public",
    links: [
      { kind: "app", url: "https://www.the-ghost-debt.online" },
      { kind: "site", url: "https://website.the-ghost-debt.online" },
      {
        kind: "repo",
        url: "https://github.com/The-Ghost-Debt-Studio/The-Ghost-Debt-Game",
      },
    ],
    caseStudy: {
      problem:
        "A browser-based 3D survival horror game set in 1932 Cambodia has to deliver atmospheric lighting, tactile storytelling, and Khmer cultural authenticity without breaking immersion behind heavy HUD overlays or requiring a desktop download to try Episode I.",
      constraints: [
        "Runs directly in WebGPU-capable browsers with dynamic resolution scaling under frame-time pressure",
        "Full English and Khmer text/subtitles paired with Khmer voice acting",
        "Persistent checkpoints in the browser plus portable save codes across episodes",
      ],
      decisions: [
        {
          title: "Put inventory, map, and clues inside the world",
          body: "Instead of a permanent HUD, Sora's satchel lets players inspect objects in 3D and her notebook holds the map, goals, notes, people, and papers. Letters and clues exist as tactile papers inside the scene.",
        },
        {
          title: "Drive tension through light, scarcity, and player actions",
          body: "The kerosene lamp runs on limited matches and oil; away from light, vision adapts slowly as color drains away. Hauntings trigger from what the player does rather than fixed timers, paired with environmental puzzles like the hall clock, gramophone cipher, and combination padlocks.",
        },
        {
          title: "Structure the story as multi-episode saves",
          body: "Episode I (The House of Mourning) is playable from start to finish, while Episodes II (The Whispering Pagoda) and III (The Drowned Village) continue directly from completed saves — backed by 17 design, story, art, audio, and technical production documents in the repository.",
          tradeoff:
            "WebGPU delivers modern lighting in the browser but requires a compatible browser and GPU; an offline desktop edition for macOS and Windows is planned.",
        },
      ],
      outcome:
        "Episode I (The House of Mourning) is live and playable end-to-end at the-ghost-debt.online alongside the studio website, with Episodes II and III in active development and full open-source code under The Ghost Debt Studio.",
      metrics: [
        { value: "Episode I", label: "playable end-to-end" },
        { value: "WebGPU", label: "browser 3D engine" },
        { value: "EN + ខ្មែរ", label: "subtitles & Khmer voice" },
        { value: "5 episodes", label: "planned & documented" },
      ],
      gallery: [
        {
          src: "/projects/the-ghost-debt/ep1-funeral.webp",
          alt: "Uncle Sok's funeral under the stilt house with portrait, candles, incense, and offerings",
          caption:
            "Episode I — Uncle Sok's funeral under the stilt house in Kampong Speu.",
          sourceUrl:
            "https://github.com/The-Ghost-Debt-Studio/The-Ghost-Debt-Game",
          capturedAt: "2026-12-20",
        },
        {
          src: "/projects/the-ghost-debt/ep1-lamp.webp",
          alt: "Sora holding a kerosene lamp at the locked compound gate at night",
          caption:
            "Episode I — Exploring the family compound gate by kerosene lamp.",
          sourceUrl:
            "https://github.com/The-Ghost-Debt-Studio/The-Ghost-Debt-Game",
          capturedAt: "2026-12-20",
        },
      ],
    },
    previewType: "landing",
    image: "/previews/the-ghost-debt-landing-3f3c81ee2a75.webp",
    logo: "/project-logos/the-ghost-debt.webp",
  },
  {
    slug: "angkor-architect",
    group: "games-3d",
    title: "Angkor Architect",
    description:
      "A playable isometric city-builder prototype inspired by the canals and reservoirs of the medieval Khmer Empire.",
    overview:
      "PixiJS draws the isometric city while a cellular simulation models water flow across elevations. Workers and barges use A* pathfinding, and local saves can be exported as JSON.",
    tags: ["PixiJS", "WebGL", "TypeScript", "Vite", "IndexedDB"],
    category: "Web",
    domains: ["Games", "Simulation"],
    status: "prototype",
    visibility: "public",
    links: [
      { kind: "app", url: "https://angkor-architecture.vercel.app" },
      {
        kind: "repo",
        url: "https://github.com/RithyBondeth/Angkor-Architecture",
      },
    ],
    previewType: "landing",
    image: "/previews/angkor-architect-landing-301421d5962d.webp",
    logo: "/project-logos/angkor-architect.webp",
  },
  {
    slug: "bondeth-ai",
    relatedLab: "/labs/voice-ai",
    group: "ai-data",
    title: "Bondeth AI",
    description:
      "A self-hosted voice platform for Khmer and English transcription, speech synthesis, and zero-shot voice cloning.",
    overview:
      "A Next.js workspace sits in front of a Python and FastAPI backend that connects to open-source speech engines. The project focuses on workflows for Khmer speakers and conversations that switch between Khmer and English.",
    tags: ["Python", "FastAPI", "PyTorch", "Next.js", "PostgreSQL", "Redis"],
    category: "Web",
    domains: ["AI"],
    status: "in-development",
    visibility: "public",
    links: [
      { kind: "repo", url: "https://github.com/RithyBondeth/Bondeth-AI" },
    ],
    previewType: "landing",
    image: "/previews/bondeth-ai-landing-4e0d38e45698.webp",
    logo: "/project-logos/bondeth-ai.webp",
  },
  {
    slug: "nexus-pc",
    group: "games-3d",
    title: "Nexus-PC",
    description:
      "An Android game library and experimental runner for DRM-free Windows games, built with Flutter and a native runtime bridge.",
    overview:
      "The Android app validates folder and ZIP imports and tracks them in a local library. An opt-in build uses Wine and Box64 to launch supported Windows executables. The runtime is experimental and does not establish general game compatibility.",
    tags: ["Flutter", "Kotlin", "C++", "Android", "Wine", "Box64"],
    category: "Mobile",
    domains: ["Games", "Developer Tools"],
    status: "in-development",
    visibility: "public",
    links: [{ kind: "repo", url: "https://github.com/RithyBondeth/Nexus-PC" }],
    previewType: "landing",
    image: "/previews/nexus-pc-landing-d5241e38d5e7.webp",
    logo: "/project-logos/nexus-pc.webp",
  },
  {
    slug: "visioncare-ai",
    group: "academic",
    title: "VisionCare AI",
    description:
      "A computer vision capstone that explores classifying eye images with convolutional neural networks.",
    overview:
      "The academic prototype first checks whether an upload shows an eye, then classifies it using a model trained on four categories. The repository includes VGG16 and ResNet18 experiments, a Flask model API, and a React frontend backed by Laravel.",
    tags: ["Python", "PyTorch", "Flask", "Laravel", "React", "Jupyter"],
    category: "Web",
    domains: ["AI", "Computer Vision"],
    tier: "practice",
    status: "academic",
    visibility: "public",
    links: [
      { kind: "repo", url: "https://github.com/RithyBondeth/Visioncare-AI" },
    ],
    previewType: "landing",
    image: "/previews/visioncare-ai-landing-c89ee2be7a67.webp",
    logo: "/project-logos/visioncare-ai.webp",
  },
];
