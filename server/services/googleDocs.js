import { google } from "googleapis";
import { readFileSync } from "fs";

const SCOPES = [
  "https://www.googleapis.com/auth/documents",
  "https://www.googleapis.com/auth/drive",
];

let docsClient = null;
let driveClient = null;

function getAuthClient() {
  if (docsClient) return docsClient;

  try {
    const credentials = JSON.parse(
      readFileSync("./config/google-credentials.json", "utf-8"),
    );

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: SCOPES,
    });

    docsClient = google.docs({ version: "v1", auth });
    driveClient = google.drive({ version: "v3", auth });

    return { docs: docsClient, drive: driveClient };
  } catch (error) {
    console.error("Google Docs auth error:", error);
    return null;
  }
}

export async function createDocument(title, content) {
  const clients = getAuthClient();
  if (!clients) return { error: "Google API not configured" };

  try {
    const doc = await clients.docs.documents.create({
      requestBody: {
        title,
        mimeType: "application/vnd.google-apps.document",
      },
    });

    const documentId = doc.data.documentId;

    if (content) {
      await clients.docs.documents.batchUpdate({
        documentId,
        requestBody: {
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: content,
              },
            },
          ],
        },
      });
    }

    return {
      documentId,
      title,
      url: `https://docs.google.com/document/d/${documentId}/edit`,
    };
  } catch (error) {
    return { error: error.message };
  }
}

export async function updateDocument(documentId, content) {
  const clients = getAuthClient();
  if (!clients) return { error: "Google API not configured" };

  try {
    const document = await clients.docs.documents.get({ documentId });
    const currentContent = document.data.body?.content?.length || 0;

    await clients.docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: "\n\n" + content,
            },
          },
        ],
      },
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

export async function appendToDocument(documentId, content) {
  const clients = getAuthClient();
  if (!clients) return { error: "Google API not configured" };

  try {
    const document = await clients.docs.documents.get({ documentId });
    const endIndex =
      document.data.body?.content?.reduce((acc, item) => {
        if (item.endIndex) return Math.max(acc, item.endIndex - 1);
        return acc;
      }, 1) || 1;

    await clients.docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: { index: endIndex },
              text: "\n\n" + content,
            },
          },
        ],
      },
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

export async function shareDocument(documentId, email) {
  const clients = getAuthClient();
  if (!clients) return { error: "Google API not configured" };

  try {
    await clients.drive.permissions.create({
      fileId: documentId,
      requestBody: {
        role: "writer",
        type: "user",
        emailAddress: email,
      },
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

export async function exportToGoogleDoc(content, title, shareWith = []) {
  const result = await createDocument(title, content);

  if (result.error) {
    return result;
  }

  for (const email of shareWith) {
    await shareDocument(result.documentId, email);
  }

  return result;
}

export async function createReportFromTemplate(templateId, data, title) {
  const clients = getAuthClient();
  if (!clients) return { error: "Google API not configured" };

  try {
    let templateContent = "";

    if (templateId) {
      const doc = await clients.docs.documents.get({ documentId: templateId });
      doc.data.body?.content?.forEach((item) => {
        if (item.paragraph?.elements) {
          item.paragraph.elements.forEach((el) => {
            templateContent += el.textRun?.text || "";
          });
          templateContent += "\n";
        }
      });
    }

    for (const [key, value] of Object.entries(data)) {
      templateContent = templateContent.replace(
        new RegExp(`{{${key}}}`, "g"),
        value,
      );
    }

    const result = await createDocument(
      title || "Generated Report",
      templateContent,
    );
    return result;
  } catch (error) {
    return { error: error.message };
  }
}

export function generateLeadReport(lead, stats) {
  return `
LEAD REPORT
==========
Generated: ${new Date().toISOString()}

CONTACT INFORMATION
-------------------
Name: ${lead.firstName} ${lead.lastName}
Email: ${lead.email}
Phone: ${lead.phone || "N/A"}
Title: ${lead.title || "N/A"}
Company: ${lead.company}
Company Size: ${lead.companySize || "N/A"}
Industry: ${lead.industry || "N/A"}

QUALIFICATION DATA
------------------
Lead Score: ${lead.score}/100
Tier: ${lead.tier?.label || "N/A"}
Status: ${lead.status || "N/A"}
Source: ${lead.source || "N/A"}

SCORE BREAKDOWN
---------------
Demographic: ${lead.scoreBreakdown?.demographic || 0}/30
Firmographic: ${lead.scoreBreakdown?.firmographic || 0}/40
Behavioral: ${lead.scoreBreakdown?.behavioral || 0}/30

ENGAGEMENT METRICS
------------------
Created: ${lead.createdAt || "N/A"}
Last Updated: ${lead.updatedAt || "N/A"}
Last Contacted: ${lead.lastContactedAt || "N/A"}

SOCIAL LINKS
------------
LinkedIn: ${lead.linkedin || "N/A"}
Twitter: ${lead.twitter || "N/A"}
Website: ${lead.website || "N/A"}

NOTES
-----
${lead.notes || "No notes"}

TAGS
----
${(lead.tags || []).join(", ") || "No tags"}
  `.trim();
}

export function generateCampaignReport(campaign, stats) {
  return `
CAMPAIGN REPORT
==============
Generated: ${new Date().toISOString()}

CAMPAIGN: ${campaign.name || "Unnamed Campaign"}
Status: ${campaign.status || "N/A"}

PERFORMANCE METRICS
--------------------
Total Emails: ${stats.total || 0}
Sent: ${stats.sent || 0}
Opened: ${stats.opened || 0}
Clicked: ${stats.clicked || 0}
Bounced: ${stats.bounced || 0}
Failed: ${stats.failed || 0}

RATES
-----
Open Rate: ${stats.openRate || 0}%
Click Rate: ${stats.clickRate || 0}%

RECOMMENDATIONS
---------------
${generateRecommendations(stats)}
  `.trim();
}

function generateRecommendations(stats) {
  const recommendations = [];

  if (parseFloat(stats.openRate) < 20) {
    recommendations.push(
      "- Open rate is below average. Consider testing different subject lines.",
    );
  }
  if (parseFloat(stats.clickRate) < 5) {
    recommendations.push(
      "- Click rate is low. Review email content and CTA placement.",
    );
  }
  if (stats.bounced > stats.total * 0.05) {
    recommendations.push(
      "- Bounce rate is high. Consider cleaning your email list.",
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "- Campaign is performing well. Continue monitoring metrics.",
    );
  }

  return recommendations.join("\n");
}
