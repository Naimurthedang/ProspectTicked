const PERSONALIZATION_TEMPLATES = {
  greeting: [
    "Hi {{firstName}},",
    "Hello {{firstName}},",
    "Hey {{firstName}},",
    "{{firstName}},",
  ],

  opener: [
    "I came across {{company}} and was impressed by what you're doing in the {{industry}} space.",
    "I noticed {{company}} has been making waves in {{industry}}.",
    "Your work at {{company}} caught my attention - particularly your focus on {{industry}}.",
    "I've been following {{company}}'s growth in the {{industry}} sector.",
    "As someone helping companies like {{company}} scale their operations,",
  ],

  body: [
    "I'd love to share how we've helped similar businesses achieve {{benefit}}.",
    "Many companies in {{industry}} are seeing significant improvements in {{benefit}} with our approach.",
    "We've worked with teams like yours to achieve {{benefit}}, and I think there could be real synergy here.",
    "Given {{company}}'s position in {{industry}}, I believe {{benefit}} could be particularly valuable.",
    "I think there's an opportunity to help {{company}} with {{benefit}} in a meaningful way.",
  ],

  cta: [
    "Would you be open to a quick 15-minute call this week?",
    "I'd love to explore if there's a fit here. Happy to jump on a quick call?",
    "Would you be interested in seeing how this could work for {{company}}?",
    "Would love to share more. Open to a brief chat?",
    "Can I send over some relevant case studies?",
  ],

  signature: [
    "Best,\n{{senderName}}",
    "Cheers,\n{{senderName}}",
    "Looking forward to connecting,\n{{senderName}}",
    "Warm regards,\n{{senderName}}",
  ],
};

const VARIABLES = {
  firstName: (lead) => lead.firstName || "there",
  lastName: (lead) => lead.lastName || "",
  fullName: (lead) => `${lead.firstName || ""} ${lead.lastName || ""}`.trim(),
  company: (lead) => lead.company || "your company",
  title: (lead) => lead.title || "your team",
  industry: (lead) => lead.industry || "technology",
  benefit: () => getRandomBenefit(),
  senderName: () => "Alex",
  painPoint: (lead) => getPainPoint(lead),
  companySize: (lead) => getCompanySizeLabel(lead.companySize),
};

function getRandomBenefit() {
  const benefits = [
    "20-30% cost reduction",
    "significant time savings",
    "improved efficiency",
    "faster growth",
    "better customer engagement",
    "streamlined operations",
  ];
  return benefits[Math.floor(Math.random() * benefits.length)];
}

function getPainPoint(lead) {
  const companySize = lead.companySize || "";
  if (companySize === "enterprise") {
    return "scaling challenges and process optimization";
  }
  if (companySize === "smb" || companySize === "startup") {
    return "limited resources and rapid growth needs";
  }
  return "efficiency and growth optimization";
}

function getCompanySizeLabel(size) {
  const labels = {
    startup: "early-stage startup",
    smb: "small to medium business",
    midmarket: "mid-market company",
    enterprise: "enterprise organization",
  };
  return labels[size] || "business";
}

function replaceVariables(text, lead, senderName = "Alex") {
  let result = text;

  for (const [key, resolver] of Object.entries(VARIABLES)) {
    const regex = new RegExp(`{{${key}}}`, "gi");
    result = result.replace(regex, resolver({ ...lead, senderName }));
  }

  return result;
}

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

export async function generatePersonalizedEmail({
  lead,
  subject,
  template,
  sequenceName,
}) {
  const senderName = "Alex";

  const greeting = replaceVariables(
    getRandomElement(PERSONALIZATION_TEMPLATES.greeting),
    lead,
    senderName,
  );
  const opener = replaceVariables(
    getRandomElement(PERSONALIZATION_TEMPLATES.opener),
    lead,
    senderName,
  );
  const body = replaceVariables(
    getRandomElement(PERSONALIZATION_TEMPLATES.body),
    lead,
    senderName,
  );
  const cta = replaceVariables(
    getRandomElement(PERSONALIZATION_TEMPLATES.cta),
    lead,
    senderName,
  );
  const signature = replaceVariables(
    getRandomElement(PERSONALIZATION_TEMPLATES.signature),
    lead,
    senderName,
  );

  const personalizedBody = `${greeting}

${opener}

${body}

${cta}

${signature}`;

  const personalizedSubject = replaceVariables(
    subject || "Quick question about {{company}}",
    lead,
    senderName,
  );

  return {
    subject: personalizedSubject,
    body: personalizedBody,
    preview: personalizedBody.substring(0, 100) + "...",
    variables: Object.keys(VARIABLES).filter(
      (v) =>
        personalizedBody.includes(`{{${v}}}`) ||
        personalizedSubject.includes(`{{${v}}}`),
    ),
  };
}

export async function generateFollowUp({
  lead,
  previousEmail,
  followUpNumber,
  reason,
}) {
  const reasons = {
    noOpen: [
      "Just wanted to make sure my previous email reached you.",
      "I hope this finds you well. Following up on my earlier message.",
      "Wanted to make sure you saw my previous email.",
    ],
    opened: [
      "I noticed you had a chance to look at my previous email.",
      "Hope you found my previous message interesting.",
      "Following up - I shared some thoughts that might be relevant to {{company}}.",
    ],
    clicked: [
      "Thanks for checking out the link I shared!",
      "Great to see you engaged with my previous email.",
      "I noticed you clicked through - would love to hear your thoughts.",
    ],
  };

  const reasonKey = reason || "noOpen";
  const templates = reasons[reasonKey] || reasons.noOpen;
  const opener = replaceVariables(getRandomElement(templates), lead);

  const followUpBody = `${opener}

${generateFollowUpBody(followUpNumber, lead)}

Best,
${"Alex"}`;

  const followUpSubject = generateFollowUpSubject(followUpNumber, lead);

  return {
    subject: followUpSubject,
    body: followUpBody,
  };
}

function generateFollowUpBody(number, lead) {
  const bodies = {
    1: "I understand you're busy, so I'll keep this brief. Would love to connect for a quick chat.",
    2: "I don't want to be a pest, but I genuinely think there could be value here. Happy to share more details.",
    3: "This will be my last follow-up for now, but I'm always here if you'd like to connect in the future.",
    4: "I'll leave you alone after this, but wanted to make sure you had all the info you might need.",
  };

  return bodies[number] || bodies[1];
}

function generateFollowUpSubject(number, lead) {
  const subjects = {
    1: "Quick follow-up, {{firstName}}",
    2: "Checking in, {{firstName}}",
    3: "Last thought, {{firstName}}",
    4: "Worth a quick chat?",
  };

  const template = subjects[number] || subjects[1];
  return replaceVariables(template, lead);
}

export async function analyzeEmailPerformance(emailData) {
  const analysis = {
    subjectLength: emailData.subject?.length || 0,
    bodyLength: emailData.body?.length || 0,
    personalizationScore: 0,
    spamScore: 0,
    suggestions: [],
  };

  if (!emailData.body) return analysis;

  const body = emailData.body.toLowerCase();

  const personalizations = [
    "{{firstName}}",
    "{{company}}",
    "{{industry}}",
    "{{title}}",
  ];
  personalizations.forEach((p) => {
    if (body.includes(p.toLowerCase())) {
      analysis.personalizationScore += 25;
    }
  });

  const spamWords = [
    "free",
    "buy now",
    "limited time",
    "act now",
    "click here",
    "winner",
    "congratulations",
    "urgent",
    "no obligation",
    "guarantee",
    "risk free",
    "make money",
    "cash",
  ];

  spamWords.forEach((word) => {
    if (body.includes(word)) {
      analysis.spamScore += 10;
    }
  });

  if (analysis.subjectLength < 20) {
    analysis.suggestions.push(
      "Subject line might be too short - aim for 30-50 characters",
    );
  }
  if (analysis.subjectLength > 70) {
    analysis.suggestions.push(
      "Subject line might get cut off on mobile devices",
    );
  }
  if (analysis.bodyLength < 100) {
    analysis.suggestions.push("Email body seems too short - add more value");
  }
  if (analysis.personalizationScore < 50) {
    analysis.suggestions.push("Add more personalization variables");
  }
  if (analysis.spamScore > 20) {
    analysis.suggestions.push(
      "Avoid spam-like language to improve deliverability",
    );
  }

  return {
    ...analysis,
    overallScore: Math.max(
      0,
      100 - analysis.spamScore + analysis.personalizationScore / 2,
    ),
  };
}
