const CONTENT_TEMPLATES = {
  blogPost: {
    structure: [
      {
        type: "hook",
        prompts: [
          "Start with a surprising statistic",
          "Begin with a provocative question",
          "Open with a compelling story",
        ],
      },
      {
        type: "intro",
        prompts: [
          "Introduce the problem",
          "Establish the stakes",
          "Connect to reader pain points",
        ],
      },
      {
        type: "body",
        prompts: [
          "Use numbered lists for clarity",
          "Include expert quotes",
          "Add real-world examples",
          "Break down complex topics",
        ],
      },
      {
        type: "cta",
        prompts: [
          "Encourage comments",
          "Invite sharing",
          "Prompt newsletter signup",
        ],
      },
    ],
    wordCount: { min: 800, max: 2500 },
  },
  socialPost: {
    platforms: {
      linkedin: { maxLength: 3000, style: "professional, insight-driven" },
      twitter: { maxLength: 280, style: "concise, engaging, hook-first" },
      instagram: { maxLength: 2200, style: "visual-first, storytelling" },
    },
    hooks: [
      "Question",
      "Bold statement",
      "Statistic",
      "Story",
      "Quote",
      "Contrarian take",
    ],
    ctas: [
      "Share your thoughts",
      "Link in bio",
      "DM me",
      "Tag a friend",
      "Save this",
    ],
  },
  email: {
    types: [
      "cold outreach",
      "follow-up",
      "nurture",
      "promotional",
      "re-engagement",
    ],
    personalization: [
      "{{firstName}}",
      "{{company}}",
      "{{industry}}",
      "{{painPoint}}",
      "{{recentAchievement}}",
    ],
  },
  adCopy: {
    google: { headlineLength: 30, descriptionLength: 90 },
    facebook: { primaryText: 125, headline: 40, description: 30 },
    linkedin: { intro: 70, body: 150 },
  },
  landingPage: {
    sections: [
      "hero",
      "problem",
      "solution",
      "socialProof",
      "features",
      "pricing",
      "faq",
      "cta",
    ],
    elements: [
      "headline",
      "subheadline",
      "heroImage",
      "valueProps",
      "testimonials",
      "ctaButton",
    ],
  },
};

const PAIN_POINTS = {
  startup: [
    "limited resources",
    "rapid scaling challenges",
    "finding product-market fit",
    "hiring top talent",
    "cash flow management",
  ],
  smb: [
    "competing with larger companies",
    "limited marketing budget",
    "operational efficiency",
    "customer acquisition costs",
    "technology adoption",
  ],
  enterprise: [
    "digital transformation",
    "process optimization",
    "stakeholder alignment",
    "legacy system integration",
    "change management",
  ],
  saas: [
    "churn reduction",
    "activation rates",
    "expansion revenue",
    "customer success scaling",
    "competitive differentiation",
  ],
};

const VALUE_PROPOSITIONS = [
  "Save 20+ hours per week",
  "Increase revenue by 30%",
  "Reduce costs by 50%",
  "Scale without adding headcount",
  "Automate repetitive tasks",
  "Get actionable insights instantly",
  "Close deals 2x faster",
];

export async function generateBlogPost({
  topic,
  industry,
  targetAudience,
  keywords = [],
}) {
  const hookTemplates = CONTENT_TEMPLATES.blogPost.structure[0].prompts;
  const hook = hookTemplates[Math.floor(Math.random() * hookTemplates.length)];

  const painPoints = PAIN_POINTS[industry] || PAIN_POINTS.startup;
  const painPoint = painPoints[Math.floor(Math.random() * painPoints.length)];

  const introTemplate = CONTENT_TEMPLATES.blogPost.structure[1].prompts;
  const intro = introTemplate[Math.floor(Math.random() * introTemplate.length)];

  const wordCount =
    Math.floor(
      Math.random() *
        (CONTENT_TEMPLATES.blogPost.wordCount.max -
          CONTENT_TEMPLATES.blogPost.wordCount.min),
    ) + CONTENT_TEMPLATES.blogPost.wordCount.min;

  const sections = [
    {
      heading: "The Hidden Cost of " + painPoint.split(" ")[0],
      content: generateSection(painPoint, 3),
    },
    {
      heading: "Why Traditional Approaches Fall Short",
      content: generateSection("legacy solutions", 2),
    },
    {
      heading: "A Better Path Forward",
      content: generateSection("modern solution", 3),
    },
    {
      heading: "How to Get Started",
      content: generateSection("implementation", 2),
    },
    { heading: "The Bottom Line", content: generateSection("summary", 1) },
  ];

  return {
    title: generateTitle(topic, industry),
    metaDescription: `${topic} for ${industry} companies. Learn how to overcome ${painPoint} and drive growth.`,
    wordCount,
    estimatedReadTime: Math.ceil(wordCount / 200),
    hook: hook,
    introduction: `In today's competitive ${industry} landscape, ${painPoint} isn't just an inconvenience—it's a silent revenue killer. ${intro}.`,
    sections,
    tags:
      keywords.length > 0 ? keywords : [industry, topic, "strategy", "growth"],
    cta: "Ready to transform your approach? Schedule a free consultation below.",
  };
}

function generateSection(topic, paragraphs) {
  const templates = [
    `Many ${industry || "businesses"} struggle with ${topic}. According to recent studies, companies that address this challenge see an average improvement of 40% in their key metrics.`,
    `The key is understanding that ${topic} requires a systematic approach rather than piecemeal solutions. Here's what the most successful organizations have discovered:`,
    `By implementing these strategies, you can expect to see measurable improvements within the first 90 days. The data consistently shows that early adopters gain significant competitive advantages.`,
  ];
  return templates.slice(0, paragraphs);
}

function generateTitle(topic, industry) {
  const templates = [
    `The Ultimate Guide to ${topic} for ${industry} Companies`,
    `How to Master ${topic}: A ${industry} Perspective`,
    `${topic}: The Missing Piece for ${industry} Growth`,
    `Why ${industry} Leaders Are Prioritizing ${topic} in 2024`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

export async function generateSocialPost({
  platform,
  topic,
  tone,
  includeCta = true,
}) {
  const platformConfig = CONTENT_TEMPLATES.socialPost.platforms[platform];
  const hooks = CONTENT_TEMPLATES.socialPost.hooks;
  const ctas = CONTENT_TEMPLATES.socialPost.ctas;

  const hook = hooks[Math.floor(Math.random() * hooks.length)];
  const valueProp =
    VALUE_PROPOSITIONS[Math.floor(Math.random() * VALUE_PROPOSITIONS.length)];

  let post = "";

  switch (hook) {
    case "Question":
      post = `Are you struggling with ${topic}?\n\nMost ${platform === "linkedin" ? "professionals" : "teams"} face this challenge daily, but few have found the right solution.\n\n`;
      break;
    case "Bold statement":
      post = `Unpopular opinion: ${topic} is overrated.\n\nHere's what actually matters:\n\n`;
      break;
    case "Statistic":
      post = `73% of ${platform === "linkedin" ? "professionals" : "businesses"} get this wrong.\n\n${topic} isn't the problem—it's how you're approaching it.\n\n`;
      break;
    case "Story":
      post = `Last month, a client told me they'd tried everything to solve ${topic}.\n\nAfter 30 minutes, we found the real issue.\n\n`;
      break;
    default:
      post = `Here's the truth about ${topic} that nobody talks about:\n\n`;
  }

  const bulletPoints =
    platform === "twitter" ? 1 : platform === "linkedin" ? 4 : 3;
  for (let i = 0; i < bulletPoints; i++) {
    post += `• ${generateBulletPoint(topic)}\n`;
  }

  if (includeCta) {
    post += `\n${ctas[Math.floor(Math.random() * ctas.length)]} if you found this valuable.`;
  }

  return {
    content: post,
    platform,
    characterCount: post.length,
    withinLimit: post.length <= platformConfig.maxLength,
    hashtags: generateHashtags(topic, platform),
    bestPostingTime: getBestPostingTime(platform),
  };
}

function generateBulletPoint(topic) {
  const bullets = [
    `Focus on ${topic} before scaling anything else`,
    `The best approach prioritizes ${topic} over speed`,
    `Don't chase shiny new tools—master ${topic} first`,
    `Consistency beats perfection when it comes to ${topic}`,
  ];
  return bullets[Math.floor(Math.random() * bullets.length)];
}

function generateHashtags(topic, platform) {
  const commonTags = ["#business", "#growth", "#strategy"];
  const topicTag = `#${topic.replace(/\s+/g, "")}`;

  if (platform === "twitter") return [...commonTags.slice(0, 2), topicTag];
  if (platform === "linkedin") return [topicTag, "#leadership", "#innovation"];
  return [topicTag, "#content", "#marketing"];
}

function getBestPostingTime(platform) {
  const times = {
    linkedin: { day: "Tuesday-Thursday", time: "8-10 AM or 5-6 PM" },
    twitter: { day: "Monday-Thursday", time: "8 AM, 12 PM, or 5 PM" },
    instagram: { day: "Monday-Friday", time: "11 AM or 7 PM" },
  };
  return times[platform] || times.linkedin;
}

export async function generateAdCopy({
  type,
  platform,
  product,
  targetAudience,
}) {
  const adConfig = CONTENT_TEMPLATES.adCopy[type];

  const headlines = [
    `Transform Your ${targetAudience} in 30 Days`,
    `The #1 Solution for ${targetAudience}`,
    `Stop Wasting Time on ${targetAudience}`,
    `Join 10,000+ ${targetAudience} Using This`,
    `Finally: A Better Way to Handle ${targetAudience}`,
  ];

  const descriptions = [
    `See results in weeks, not months. ${product}`,
    `Trusted by industry leaders. Start free today.`,
    `Simple setup. Powerful results. ${product}`,
    `Join the revolution. Limited time offer.`,
    `Everything you need to succeed with ${targetAudience}`,
  ];

  return {
    headlines: headlines.slice(0, 3),
    descriptions: descriptions.slice(0, 2),
    platform,
    type,
    characterLimits: adConfig,
  };
}

export async function generateLandingPageCopy({ product, offer, guarantee }) {
  return {
    hero: {
      headline: `Get ${offer} Without the ${product} Headaches`,
      subheadline: `Join 5,000+ ${product} teams who've simplified their approach and seen 3x results`,
      ctaText: "Get Started Free",
    },
    problem: {
      headline: "Sound Familiar?",
      painPoints: [
        "Hours wasted on manual processes",
        "Scattered tools and data",
        "Team members working in silos",
        "Results that never match the promises",
      ],
    },
    solution: {
      headline: "The Smarter Approach",
      valueProps: [
        { title: "Set Up in Minutes", desc: "No technical skills required" },
        { title: "See Results Fast", desc: "Average improvement in 2 weeks" },
        { title: "Scales With You", desc: "From startup to enterprise" },
      ],
    },
    testimonials: [
      {
        name: "Sarah M.",
        role: "VP of Marketing",
        company: "TechCorp",
        quote: "Game-changer for our team. Wish we found this sooner.",
      },
      {
        name: "James L.",
        role: "Founder",
        company: "StartupXYZ",
        quote: "Simple, powerful, and actually works.",
      },
    ],
    guarantee: guarantee || "100% satisfaction guarantee. No questions asked.",
    cta: {
      headline: "Ready to Transform Your Results?",
      buttonText: "Start Free Trial",
      supportingText: "No credit card required. 14-day free trial.",
    },
  };
}

export async function generateColdEmail({ recipient, product, valueProp }) {
  const subjectLines = [
    `Quick question about ${recipient.company}`,
    `${recipient.firstName} - opportunity for ${recipient.company}`,
    `Idea for ${recipient.firstName}`,
    `Can we solve this together?`,
  ];

  const openings = [
    `I noticed ${recipient.company} is growing fast, and I wanted to share something that might help with ${valueProp}.`,
    `Most teams at ${recipient.company}'s stage struggle with ${valueProp}. Here's what usually works...`,
    `I have an idea that could help ${recipient.company} ${valueProp}. Interested in a quick chat?`,
  ];

  const body = `Hi ${recipient.firstName},

${openings[Math.floor(Math.random() * openings.length)]}

We help companies like ${recipient.company} achieve ${valueProp} through a simple, systematic approach.

Would you be open to a 15-minute call this week to explore if there's a fit?

Best,
Alex`;

  return {
    subject: subjectLines[Math.floor(Math.random() * subjectLines.length)],
    previewText: `Quick question about ${recipient.company}...`,
    body,
    followUpDays: [2, 4, 7],
  };
}
