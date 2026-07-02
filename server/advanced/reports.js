import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/reports.json";

function loadReportData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { geoReports: [], seoReports: [], performanceReports: [] };
}

function saveReportData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

const LOCATIONS = [
  {
    id: "us-east",
    name: "US East",
    region: "North America",
    country: "United States",
  },
  {
    id: "us-west",
    name: "US West",
    region: "North America",
    country: "United States",
  },
  { id: "eu-west", name: "EU West", region: "Europe", country: "Ireland" },
  {
    id: "eu-central",
    name: "EU Central",
    region: "Europe",
    country: "Germany",
  },
  {
    id: "ap-southeast",
    name: "AP Southeast",
    region: "Asia Pacific",
    country: "Singapore",
  },
  {
    id: "ap-northeast",
    name: "AP Northeast",
    region: "Asia Pacific",
    country: "Japan",
  },
];

export function generateGeoReport(config = {}) {
  const data = loadReportData();

  const report = {
    id: uuidv4(),
    type: "geo",
    name: config.name || `Geo Report ${new Date().toLocaleDateString()}`,
    targetKeywords: config.keywords || [],
    targetLocations: config.locations || ["us-east"],
    dateRange: config.dateRange || "last_30_days",
    generatedAt: new Date().toISOString(),
    metrics: generateGeoMetrics(config),
    insights: generateGeoInsights(config),
    recommendations: generateGeoRecommendations(config),
  };

  data.geoReports.push(report);
  saveReportData(data);
  return report;
}

function generateGeoMetrics(config) {
  const locations = config.locations || ["us-east"];
  const metrics = {};

  for (const loc of locations) {
    const location = LOCATIONS.find((l) => l.id === loc) || LOCATIONS[0];
    metrics[loc] = {
      location: location.name,
      region: location.region,
      country: location.country,
      impressions: Math.floor(Math.random() * 50000) + 10000,
      clicks: Math.floor(Math.random() * 5000) + 1000,
      ctr: (Math.random() * 5 + 1).toFixed(2),
      avgPosition: Math.floor(Math.random() * 20) + 1,
      conversions: Math.floor(Math.random() * 500) + 50,
      revenue: Math.floor(Math.random() * 50000) + 5000,
    };
  }

  return metrics;
}

function generateGeoInsights(config) {
  return [
    {
      type: "opportunity",
      title: "High Potential Region",
      description:
        "EU West shows 45% higher CTR than average - consider increasing budget allocation",
      impact: "high",
    },
    {
      type: "warning",
      title: "Position Decline",
      description:
        "US East has dropped 3 positions on core keywords over the past week",
      impact: "medium",
    },
    {
      type: "success",
      title: "Strong AP Performance",
      description: "AP Southeast has the highest conversion rate at 4.2%",
      impact: "positive",
    },
  ];
}

function generateGeoRecommendations(config) {
  return [
    {
      priority: "high",
      action: "Increase bids in EU West region",
      reason: "Higher CTR and conversion rates indicate strong market fit",
      expectedImpact: "+25% conversions",
    },
    {
      priority: "medium",
      action: "Optimize content for US East keywords",
      reason: "Position decline may be affecting overall traffic",
      expectedImpact: "+15% impressions",
    },
    {
      priority: "low",
      action: "Test AP Southeast messaging",
      reason: "High conversion rate but low volume - messaging resonates well",
      expectedImpact: "+10% volume",
    },
  ];
}

export function generateSeoReport(config = {}) {
  const data = loadReportData();

  const report = {
    id: uuidv4(),
    type: "seo",
    name: config.name || `SEO Report ${new Date().toLocaleDateString()}`,
    domain: config.domain || "example.com",
    dateRange: config.dateRange || "last_30_days",
    generatedAt: new Date().toISOString(),
    scores: generateSeoScores(config),
    technicalIssues: generateTechnicalIssues(config),
    keywordAnalysis: generateKeywordAnalysis(config),
    backlinkProfile: generateBacklinkProfile(config),
    recommendations: generateSeoRecommendations(config),
  };

  data.seoReports.push(report);
  saveReportData(data);
  return report;
}

function generateSeoScores(config) {
  return {
    overall: Math.floor(Math.random() * 30) + 70,
    technical: Math.floor(Math.random() * 25) + 75,
    onPage: Math.floor(Math.random() * 30) + 70,
    offPage: Math.floor(Math.random() * 35) + 65,
    userExperience: Math.floor(Math.random() * 20) + 80,
  };
}

function generateTechnicalIssues(config) {
  return [
    {
      severity: "critical",
      issue: "Missing meta descriptions",
      pagesAffected: Math.floor(Math.random() * 20) + 5,
      recommendation: "Add unique meta descriptions to all pages",
    },
    {
      severity: "warning",
      issue: "Slow page load times",
      pagesAffected: Math.floor(Math.random() * 10) + 2,
      recommendation: "Optimize images and enable compression",
    },
    {
      severity: "info",
      issue: "Missing alt text on images",
      pagesAffected: Math.floor(Math.random() * 50) + 10,
      recommendation: "Add descriptive alt text to all images",
    },
  ];
}

function generateKeywordAnalysis(config) {
  const keywords = config.keywords || [
    "lead generation",
    "sales software",
    "CRM",
  ];
  return keywords.map((kw) => ({
    keyword: kw,
    volume: Math.floor(Math.random() * 10000) + 1000,
    difficulty: Math.floor(Math.random() * 100),
    position: Math.floor(Math.random() * 50) + 1,
    trend: ["up", "down", "stable"][Math.floor(Math.random() * 3)],
    cpc: (Math.random() * 10 + 1).toFixed(2),
  }));
}

function generateBacklinkProfile(config) {
  return {
    totalBacklinks: Math.floor(Math.random() * 5000) + 500,
    referringDomains: Math.floor(Math.random() * 500) + 50,
    domainAuthority: Math.floor(Math.random() * 30) + 40,
    toxicScore: Math.floor(Math.random() * 20),
    newLinks30d: Math.floor(Math.random() * 100) + 10,
    lostLinks30d: Math.floor(Math.random() * 30),
  };
}

function generateSeoRecommendations(config) {
  return [
    {
      category: "technical",
      priority: "high",
      title: "Fix crawl errors",
      description:
        "12 pages returning 404 errors should be redirected or fixed",
      effort: "medium",
      impact: "high",
    },
    {
      category: "content",
      priority: "medium",
      title: "Improve title tags",
      description: "25 pages have title tags over 60 characters",
      effort: "low",
      impact: "medium",
    },
    {
      category: "links",
      priority: "low",
      title: "Disavow toxic links",
      description: "15 backlinks from suspicious domains detected",
      effort: "low",
      impact: "medium",
    },
  ];
}

export function generatePerformanceReport(config = {}) {
  const data = loadReportData();

  const report = {
    id: uuidv4(),
    type: "performance",
    name:
      config.name || `Performance Report ${new Date().toLocaleDateString()}`,
    dateRange: config.dateRange || "last_30_days",
    generatedAt: new Date().toISOString(),
    metrics: generatePerformanceMetrics(config),
    trends: generatePerformanceTrends(config),
    anomalies: generatePerformanceAnomalies(config),
    recommendations: generatePerformanceRecommendations(config),
  };

  data.performanceReports.push(report);
  saveReportData(data);
  return report;
}

function generatePerformanceMetrics(config) {
  return {
    pageSpeed: {
      desktop: Math.floor(Math.random() * 30) + 70,
      mobile: Math.floor(Math.random() * 35) + 60,
    },
    coreWebVitals: {
      lcp: Math.floor(Math.random() * 2000) + 1500,
      fid: Math.floor(Math.random() * 100) + 50,
      cls: (Math.random() * 0.1 + 0.05).toFixed(3),
    },
    engagement: {
      bounceRate: (Math.random() * 30 + 40).toFixed(1),
      avgSessionDuration: Math.floor(Math.random() * 180) + 60,
      pagesPerSession: (Math.random() * 3 + 1).toFixed(1),
    },
    conversion: {
      overall: (Math.random() * 3 + 2).toFixed(2),
      byChannel: {
        organic: (Math.random() * 4 + 2).toFixed(2),
        paid: (Math.random() * 5 + 1).toFixed(2),
        direct: (Math.random() * 3 + 2).toFixed(2),
        social: (Math.random() * 2 + 0.5).toFixed(2),
      },
    },
  };
}

function generatePerformanceTrends(config) {
  return {
    traffic: generateTrendData(30),
    conversions: generateTrendData(30),
    revenue: generateTrendData(30),
  };
}

function generateTrendData(days) {
  const data = [];
  let value = Math.random() * 100 + 50;
  for (let i = 0; i < days; i++) {
    value = Math.max(10, value + (Math.random() - 0.5) * 20);
    data.push({
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      value: Math.round(value),
    });
  }
  return data;
}

function generatePerformanceAnomalies(config) {
  return [
    {
      metric: "Bounce Rate",
      severity: "warning",
      description: "Homepage bounce rate increased 15% on mobile devices",
      timestamp: new Date().toISOString(),
    },
    {
      metric: "Page Load Time",
      severity: "info",
      description: "/pricing page loading 2s slower than average",
      timestamp: new Date().toISOString(),
    },
  ];
}

function generatePerformanceRecommendations(config) {
  return [
    {
      priority: "high",
      metric: "Mobile Page Speed",
      recommendation: "Compress product images to reduce load time by ~40%",
      potentialSavings: "~1.5s load time",
    },
    {
      priority: "medium",
      metric: "Checkout Conversion",
      recommendation: "Add trust badges and simplify form fields",
      potentialSavings: "+12% conversions",
    },
  ];
}

export function getGeoReports() {
  return loadReportData().geoReports.sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt),
  );
}

export function getSeoReports() {
  return loadReportData().seoReports.sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt),
  );
}

export function getPerformanceReports() {
  return loadReportData().performanceReports.sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt),
  );
}

export function getReport(id) {
  const data = loadReportData();
  return (
    data.geoReports.find((r) => r.id === id) ||
    data.seoReports.find((r) => r.id === id) ||
    data.performanceReports.find((r) => r.id === id)
  );
}

export function deleteReport(id) {
  const data = loadReportData();
  data.geoReports = data.geoReports.filter((r) => r.id !== id);
  data.seoReports = data.seoReports.filter((r) => r.id !== id);
  data.performanceReports = data.performanceReports.filter((r) => r.id !== id);
  saveReportData(data);
  return true;
}

export function getAvailableLocations() {
  return LOCATIONS;
}
