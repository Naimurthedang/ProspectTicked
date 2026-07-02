import { loadData, saveData } from "../store.js";
import { v4 as uuidv4 } from "uuid";

export async function scrapeCompanyData(companyName) {
  const mockCompanyData = {
    name: companyName,
    description: `Leading company in the technology sector`,
    website: `https://${companyName.toLowerCase().replace(/\s+/g, "")}.com`,
    founded: Math.floor(Math.random() * 30) + 1990,
    employees: ["10-50", "50-200", "200-500", "500-1000", "1000-5000", "5000+"][
      Math.floor(Math.random() * 6)
    ],
    industry: [
      "Technology",
      "SaaS",
      "Healthcare",
      "Finance",
      "E-commerce",
      "Manufacturing",
    ][Math.floor(Math.random() * 6)],
    headquarters: [
      "San Francisco, CA",
      "New York, NY",
      "Austin, TX",
      "Seattle, WA",
      "Boston, MA",
    ][Math.floor(Math.random() * 5)],
    linkedin: `https://linkedin.com/company/${companyName.toLowerCase().replace(/\s+/g, "-")}`,
    twitter: `@${companyName.toLowerCase().replace(/\s+/g, "")}`,
    facebook: `https://facebook.com/${companyName.toLowerCase().replace(/\s+/g, "")}`,
    technologies: getTechnologies(),
    funding: generateFunding(),
    news: generateNews(companyName),
    jobs: generateJobs(),
    Crunchbase: `https://crunchbase.com/organization/${companyName.toLowerCase().replace(/\s+/g, "-")}`,
    logo: null,
    socialLinks: {},
  };

  return mockCompanyData;
}

function getTechnologies() {
  const techStacks = [
    {
      category: "Web Framework",
      options: ["React", "Angular", "Vue.js", "Next.js", "Django", "Rails"],
    },
    {
      category: "Backend",
      options: ["Node.js", "Python", "Ruby", "Go", "Java", "Rust"],
    },
    {
      category: "Database",
      options: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "DynamoDB"],
    },
    {
      category: "Cloud",
      options: ["AWS", "Google Cloud", "Azure", "Heroku", "Vercel"],
    },
    {
      category: "CMS",
      options: ["WordPress", "Contentful", "Sanity", "Strapi", "None"],
    },
  ];

  return techStacks.map((stack) => ({
    category: stack.category,
    technology: stack.options[Math.floor(Math.random() * stack.options.length)],
  }));
}

function generateFunding() {
  const rounds = ["Seed", "Series A", "Series B", "Series C", "IPO"];
  const round = rounds[Math.floor(Math.random() * 3)];
  const amounts = {
    Seed: ["$500K", "$1M", "$2M", "$3M", "$5M"],
    "Series A": ["$5M", "$10M", "$15M", "$20M", "$30M"],
    "Series B": ["$20M", "$30M", "$50M", "$75M", "$100M"],
    "Series C": ["$50M", "$100M", "$150M", "$200M", "$300M"],
    IPO: ["$500M+"],
  };

  return {
    lastRound: round,
    amount: amounts[round][Math.floor(Math.random() * amounts[round].length)],
    date: `${Math.floor(Math.random() * 10) + 2015}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, "0")}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, "0")}`,
    investors: [
      "Sequoia Capital",
      "Andreessen Horowitz",
      "Y Combinator",
      "Tiger Global",
      "Accel Partners",
    ]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 3) + 1),
  };
}

function generateNews(companyName) {
  return [
    {
      title: `${companyName} Raises New Funding Round`,
      source: "TechCrunch",
      date: "2024-01-15",
      url: "#",
    },
    {
      title: `How ${companyName} is Transforming the Industry`,
      source: "Forbes",
      date: "2024-02-20",
      url: "#",
    },
    {
      title: `${companyName} Expands to New Markets`,
      source: "Business Insider",
      date: "2024-03-10",
      url: "#",
    },
  ];
}

function generateJobs() {
  const jobTitles = [
    "Senior Software Engineer",
    "Product Manager",
    "Sales Director",
    "Marketing Manager",
    "DevOps Engineer",
    "Data Scientist",
  ];

  return jobTitles.slice(0, Math.floor(Math.random() * 4) + 2).map((title) => ({
    title,
    location: ["Remote", "San Francisco, CA", "New York, NY", "Austin, TX"][
      Math.floor(Math.random() * 4)
    ],
    url: "#",
  }));
}

export function parseCSVLeads(csvContent) {
  const lines = csvContent.trim().split("\n");
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

  const leads = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const lead = {};

    headers.forEach((header, index) => {
      const value = values[index]?.trim().replace(/^"|"$/g, "");
      lead[header] = value;
    });

    if (lead.firstname || lead.first_name) {
      lead.firstName = lead.firstname || lead.first_name;
    }
    if (lead.lastname || lead.last_name) {
      lead.lastName = lead.lastname || lead.last_name;
    }

    leads.push(lead);
  }

  return leads;
}

function parseCSVLine(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  values.push(current);

  return values;
}

export function parseVCard(vcardContent) {
  const lines = vcardContent.split("\n");
  const contact = {};

  const fieldMap = {
    FN: "fullName",
    N: "name",
    EMAIL: "email",
    TEL: "phone",
    ORG: "company",
    TITLE: "title",
    URL: "website",
    NOTE: "notes",
  };

  for (const line of lines) {
    const [field, ...valueParts] = line.split(":");
    const value = valueParts.join(":");

    for (const [vcfField, mappedField] of Object.entries(fieldMap)) {
      if (field.startsWith(vcfField)) {
        contact[mappedField] = value.replace(/;/g, " ").trim();
      }
    }
  }

  if (contact.name) {
    const nameParts = contact.name.split(" ");
    contact.firstName = nameParts[0] || "";
    contact.lastName = nameParts.slice(1).join(" ") || "";
  }

  return contact;
}

export function enrichLeadFromCompany(lead, companyData) {
  return {
    ...lead,
    companyWebsite: companyData.website,
    companyDescription: companyData.description,
    companySize: companyData.employees,
    companyIndustry: companyData.industry,
    companyLinkedin: companyData.linkedin,
    companyTwitter: companyData.twitter,
    companyTechnologies: companyData.technologies,
    companyFunding: companyData.funding,
    companyNews: companyData.news,
    companyJobs: companyData.jobs,
  };
}

export function findContactPatterns(companyData) {
  const patterns = [];

  const emailPatterns = [
    {
      pattern: "firstname.lastname@domain.com",
      description: "Standard corporate format",
    },
    {
      pattern: "firstname@domain.com",
      description: "Simple first name format",
    },
    {
      pattern: "firstname_lastname@domain.com",
      description: "Underscore separator",
    },
    {
      pattern: "f.lastname@domain.com",
      description: "First initial + last name",
    },
    { pattern: "firstname.l@domain.com", description: "First name + initial" },
  ];

  const domain =
    companyData.website?.replace(/^https?:\/\//, "").replace(/\/.*$/, "") ||
    "company.com";

  patterns.push({
    type: "email",
    domain,
    templates: emailPatterns.map((p) => ({
      ...p,
      example: p.pattern.replace("domain.com", domain),
    })),
  });

  return patterns;
}
