import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { q, type = "company" } = req.query;
    if (!q) return res.status(400).json({ error: "Query required" });

    const mockResults = {
      company: [
        {
          name: q,
          description: `Leading company in the ${type} sector`,
          founded: "2010",
          employees: "500-1000",
          website: `https://${q.toLowerCase().replace(/\s+/g, "")}.com`,
        },
        {
          name: `${q} Inc`,
          description: "Innovative technology solutions provider",
          founded: "2015",
          employees: "100-500",
          website: `https://${q.toLowerCase().replace(/\s+/g, "")}inc.com`,
        },
      ],
      person: [
        {
          name: q,
          title: "VP of Sales",
          company: "Tech Corp",
          linkedin: `https://linkedin.com/in/${q.toLowerCase().replace(/\s+/g, "-")}`,
        },
      ],
    };

    res.json({
      results: mockResults[type] || mockResults.company,
      query: q,
      type,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
