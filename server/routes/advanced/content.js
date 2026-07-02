import express from "express";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const {
      generateBlogPost,
      generateSocialPost,
      generateAdCopy,
      generateLandingPageCopy,
      generateColdEmail,
    } = await import("../advanced/contentGenerator.js");
    const { type, ...data } = req.body;

    let result;
    switch (type) {
      case "blog":
        result = await generateBlogPost(data);
        break;
      case "social":
        result = await generateSocialPost(data);
        break;
      case "ad":
        result = await generateAdCopy(data);
        break;
      case "landing":
        result = await generateLandingPageCopy(data);
        break;
      case "email":
        result = await generateColdEmail(data);
        break;
      default:
        return res.status(400).json({ error: "Invalid content type" });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/ideas", async (req, res) => {
  try {
    const { VALUE_PROPOSITIONS, PAIN_POINTS } =
      await import("../advanced/contentGenerator.js");
    res.json({
      valuePropositions: VALUE_PROPOSITIONS,
      painPoints: PAIN_POINTS,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
