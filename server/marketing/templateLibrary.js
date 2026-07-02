import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/templates.json";

function loadTemplateData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { templates: [], categories: [] };
}

function saveTemplateData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const DEFAULT_TEMPLATES = [
  {
    id: "welcome",
    name: "Welcome Email",
    category: "onboarding",
    subject: "Welcome to {{company}}!",
    content: `<h1>Welcome aboard, {{firstName}}!</h1>
<p>Thanks for joining us. We're thrilled to have you.</p>
<h2>Getting Started</h2>
<ol>
<li>Complete your profile</li>
<li>Explore our features</li>
<li>Reach out if you need help</li>
</ol>
<p>Best,<br>The {{company}} Team</p>`,
    preview: "Welcome email for new signups",
    tags: ["welcome", "onboarding", "new user"],
  },
  {
    id: "follow-up",
    name: "Follow-Up Email",
    category: "follow-up",
    subject: "Following up on our conversation",
    content: `<p>Hi {{firstName}},</p>
<p>I wanted to follow up on our recent conversation about {{company}}.</p>
<p>Did you have any questions I could answer? I'm happy to help.</p>
<p>Best regards,<br>{{senderName}}</p>`,
    preview: "Professional follow-up message",
    tags: ["follow-up", "nurture"],
  },
  {
    id: "lead-magnet",
    name: "Lead Magnet Delivery",
    category: "delivery",
    subject: "Your download is ready: {{resourceName}}",
    content: `<h1>Your download is ready!</h1>
<p>Hi {{firstName}},</p>
<p>Thank you for your interest in {{resourceName}}. You can download it using the button below.</p>
<p><a href="{{downloadLink}}" style="display:inline-block;background:#6366f1;color:white;padding:12px 24px;text-decoration:none;border-radius:8px;">Download Now</a></p>
<p>Questions? Just reply to this email.</p>`,
    preview: "Deliver lead magnet content",
    tags: ["lead-magnet", "delivery", "download"],
  },
  {
    id: "abandoned-cart",
    name: "Abandoned Cart Reminder",
    category: "ecommerce",
    subject: "You left something behind...",
    content: `<p>Hi {{firstName}},</p>
<p>We noticed you left some items in your cart:</p>
<ul>{{cartItems}}</ul>
<p><strong>Total: {{cartTotal}}</strong></p>
<p><a href="{{cartLink}}">Complete your purchase</a></p>
<p>This offer expires in {{expiryTime}}.</p>`,
    preview: "Re-engage abandoned carts",
    tags: ["cart", "recovery", "urgent"],
  },
  {
    id: "re-engagement",
    name: "Re-Engagement Campaign",
    category: "winback",
    subject: "We miss you, {{firstName}}!",
    content: `<p>Hi {{firstName}},</p>
<p>It's been a while since you last visited {{company}}. We've been thinking about you!</p>
<p>Here's what's new:</p>
<ul>
<li>{{feature1}}</li>
<li>{{feature2}}</li>
<li>{{feature3}}</li>
</ul>
<p><a href="{{returnLink}}">Come back and see</a></p>`,
    preview: "Win back inactive customers",
    tags: ["winback", "re-engagement", "inactive"],
  },
  {
    id: "webinar-invite",
    name: "Webinar Invitation",
    category: "events",
    subject: "You're invited: {{webinarTitle}}",
    content: `<h1>You're Invited!</h1>
<p>Hi {{firstName}},</p>
<p>Join us for <strong>{{webinarTitle}}</strong></p>
<p><strong>Date:</strong> {{webinarDate}}<br>
<strong>Time:</strong> {{webinarTime}}<br>
<strong>Duration:</strong> {{webinarDuration}}</p>
<p>What you'll learn:</p>
<ul>{{webinarBenefits}}</ul>
<p><a href="{{webinarLink}}" style="display:inline-block;background:#10b981;color:white;padding:12px 24px;text-decoration:none;border-radius:8px;">Register Now</a></p>`,
    preview: "Webinar/event invitation",
    tags: ["webinar", "event", "invitation"],
  },
  {
    id: "promo-announcement",
    name: "Promotional Announcement",
    category: "promotional",
    subject: "🎉 {{promotionTitle}}",
    content: `<h1>{{promotionTitle}}</h1>
<p>{{promotionDescription}}</p>
<p><strong>Use code: {{promoCode}}</strong></p>
<p><strong>Expires:</strong> {{expiryDate}}</p>
<p><a href="{{promoLink}}" style="display:inline-block;background:#ef4444;color:white;padding:12px 24px;text-decoration:none;border-radius:8px;">Shop Now</a></p>`,
    preview: "Promotional offer announcement",
    tags: ["promo", "sale", "announcement"],
  },
  {
    id: "survey-request",
    name: "Feedback Survey",
    category: "feedback",
    subject: "Quick question for you, {{firstName}}",
    content: `<p>Hi {{firstName}},</p>
<p>We're always looking to improve and would love your feedback.</p>
<p>Could you take 2 minutes to answer a few quick questions?</p>
<p><a href="{{surveyLink}}" style="display:inline-block;background:#6366f1;color:white;padding:12px 24px;text-decoration:none;border-radius:8px;">Take Survey</a></p>
<p>As a thank you, you'll be entered to win {{reward}}!</p>
<p>Thanks!<br>{{senderName}}</p>`,
    preview: "Request customer feedback",
    tags: ["survey", "feedback", "nps"],
  },
];

export function initializeTemplates() {
  const data = loadTemplateData();
  if (data.templates.length === 0) {
    data.templates = DEFAULT_TEMPLATES;
    data.categories = [
      "onboarding",
      "follow-up",
      "delivery",
      "ecommerce",
      "winback",
      "events",
      "promotional",
      "feedback",
    ];
    saveTemplateData(data);
  }
  return data.templates;
}

export function getTemplates(filters = {}) {
  let templates = initializeTemplates();

  if (filters.category) {
    templates = templates.filter((t) => t.category === filters.category);
  }
  if (filters.tag) {
    templates = templates.filter((t) => t.tags?.includes(filters.tag));
  }
  if (filters.search) {
    const search = filters.search.toLowerCase();
    templates = templates.filter(
      (t) =>
        t.name.toLowerCase().includes(search) ||
        t.subject.toLowerCase().includes(search) ||
        t.tags?.some((tag) => tag.toLowerCase().includes(search)),
    );
  }

  return templates;
}

export function getTemplate(id) {
  const templates = initializeTemplates();
  return templates.find((t) => t.id === id);
}

export function createTemplate(templateData) {
  const data = loadTemplateData();

  const template = {
    id: uuidv4(),
    name: templateData.name,
    category: templateData.category || "custom",
    subject: templateData.subject,
    content: templateData.content,
    preview: templateData.preview || "",
    tags: templateData.tags || [],
    isBuiltIn: false,
    createdAt: new Date().toISOString(),
  };

  data.templates.push(template);
  saveTemplateData(data);
  return template;
}

export function updateTemplate(id, updates) {
  const data = loadTemplateData();
  const index = data.templates.findIndex((t) => t.id === id);
  if (index === -1 || data.templates[index].isBuiltIn) return null;

  data.templates[index] = { ...data.templates[index], ...updates };
  saveTemplateData(data);
  return data.templates[index];
}

export function deleteTemplate(id) {
  const data = loadTemplateData();
  const template = data.templates.find((t) => t.id === id);
  if (!template || template.isBuiltIn) return false;

  data.templates = data.templates.filter((t) => t.id !== id);
  saveTemplateData(data);
  return true;
}

export function duplicateTemplate(id) {
  const template = getTemplate(id);
  if (!template) return null;

  return createTemplate({
    ...template,
    name: `${template.name} (Copy)`,
    isBuiltIn: false,
  });
}

export function getCategories() {
  const data = loadTemplateData();
  return data.categories.length > 0
    ? data.categories
    : [
        "onboarding",
        "follow-up",
        "delivery",
        "ecommerce",
        "winback",
        "events",
        "promotional",
        "feedback",
      ];
}

export function renderTemplate(template, variables) {
  let content = template.content || "";
  let subject = template.subject || "";

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, "gi");
    content = content.replace(regex, value || "");
    subject = subject.replace(regex, value || "");
  }

  return { subject, content };
}
