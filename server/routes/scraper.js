import express from "http";

const router = express.Router();

router.get("/company", async (req, res) => {
  try {
    const { scrapeCompanyData, enrichLeadFromCompany, findContactPatterns } =
      await import("../scrapers/companyScraper.js");
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ error: "Company name is required" });
    }

    const companyData = await scrapeCompanyData(name);
    const contactPatterns = findContactPatterns(companyData);

    res.json({
      company: companyData,
      contactPatterns,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/enrich", async (req, res) => {
  try {
    const { scrapeCompanyData, enrichLeadFromCompany } =
      await import("../scrapers/companyScraper.js");
    const { lead, companyName } = req.body;

    if (!lead || !companyName) {
      return res
        .status(400)
        .json({ error: "lead and companyName are required" });
    }

    const companyData = await scrapeCompanyData(companyName);
    const enrichedLead = enrichLeadFromCompany(lead, companyData);

    res.json(enrichedLead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/parse-csv", async (req, res) => {
  try {
    const { parseCSVLeads } = await import("../scrapers/companyScraper.js");
    const { csv } = req.body;

    if (!csv) {
      return res.status(400).json({ error: "CSV content is required" });
    }

    const leads = parseCSVLeads(csv);
    res.json({ leads, count: leads.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/parse-vcard", async (req, res) => {
  try {
    const { parseVCard } = await import("../scrapers/companyScraper.js");
    const { vcard } = req.body;

    if (!vcard) {
      return res.status(400).json({ error: "VCard content is required" });
    }

    const contact = parseVCard(vcard);
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
