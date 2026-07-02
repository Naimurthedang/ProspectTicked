import React, { useState, useEffect } from "react";

const CONTENT_TYPES = [
  {
    id: "blog",
    name: "Blog Post",
    icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
    description: "Generate engaging blog content",
  },
  {
    id: "social",
    name: "Social Post",
    icon: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z",
    description: "LinkedIn, Twitter, Instagram posts",
  },
  {
    id: "ad",
    name: "Ad Copy",
    icon: "M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z",
    description: "Compelling ad variations",
  },
  {
    id: "landing",
    name: "Landing Page",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    description: "High-converting page copy",
  },
  {
    id: "email",
    name: "Cold Email",
    icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    description: "Personalized outreach emails",
  },
];

export default function ContentStudio() {
  const [activeType, setActiveType] = useState("blog");
  const [generatedContent, setGeneratedContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    topic: "",
    product: "",
    audience: "",
    tone: "professional",
    platform: "linkedin",
    headline: "",
    cta: "Book a demo",
  });

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGeneratedContent(null);

    try {
      const res = await fetch("/api/content/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeType,
          ...formData,
        }),
      });
      const data = await res.json();
      setGeneratedContent(data);
    } catch (error) {
      console.error("Generation failed:", error);
      setGeneratedContent({
        error: "Failed to generate content. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const getFormFields = () => {
    switch (activeType) {
      case "blog":
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Topic
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                className="input"
                placeholder="e.g., The Future of AI in Sales"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product/Service
              </label>
              <input
                type="text"
                value={formData.product}
                onChange={(e) =>
                  setFormData({ ...formData, product: e.target.value })
                }
                className="input"
                placeholder="What you're promoting"
              />
            </div>
          </>
        );
      case "social":
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Platform
              </label>
              <select
                value={formData.platform}
                onChange={(e) =>
                  setFormData({ ...formData, platform: e.target.value })
                }
                className="input"
              >
                <option value="linkedin">LinkedIn</option>
                <option value="twitter">Twitter</option>
                <option value="instagram">Instagram</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Topic
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                className="input"
                placeholder="What to post about"
                required
              />
            </div>
          </>
        );
      case "ad":
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={formData.headline}
                onChange={(e) =>
                  setFormData({ ...formData, headline: e.target.value })
                }
                className="input"
                placeholder="Main message"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product
              </label>
              <input
                type="text"
                value={formData.product}
                onChange={(e) =>
                  setFormData({ ...formData, product: e.target.value })
                }
                className="input"
                placeholder="What you're selling"
              />
            </div>
          </>
        );
      case "landing":
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product/Service
              </label>
              <input
                type="text"
                value={formData.product}
                onChange={(e) =>
                  setFormData({ ...formData, product: e.target.value })
                }
                className="input"
                placeholder="What you're offering"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Call to Action
              </label>
              <input
                type="text"
                value={formData.cta}
                onChange={(e) =>
                  setFormData({ ...formData, cta: e.target.value })
                }
                className="input"
                placeholder="Button text"
              />
            </div>
          </>
        );
      case "email":
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                value={formData.audience}
                onChange={(e) =>
                  setFormData({ ...formData, audience: e.target.value })
                }
                className="input"
                placeholder="Their name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Topic
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                className="input"
                placeholder="Email subject/topic"
                required
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Content Studio</h1>
        <p className="text-slate-500">
          AI-powered content generation for all your marketing needs
        </p>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
        {CONTENT_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => {
              setActiveType(type.id);
              setGeneratedContent(null);
            }}
            className={`p-4 rounded-lg border-2 transition-all text-left ${
              activeType === type.id
                ? "border-primary bg-primary/5"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <svg
              className={`w-8 h-8 mb-2 ${
                activeType === type.id ? "text-primary" : "text-slate-400"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={type.icon}
              />
            </svg>
            <h3
              className={`font-semibold ${
                activeType === type.id ? "text-primary" : "text-slate-900"
              }`}
            >
              {type.name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{type.description}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">
            Generate {CONTENT_TYPES.find((t) => t.id === activeType)?.name}
          </h2>
          <form onSubmit={handleGenerate} className="space-y-4">
            {getFormFields()}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tone
              </label>
              <select
                value={formData.tone}
                onChange={(e) =>
                  setFormData({ ...formData, tone: e.target.value })
                }
                className="input"
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
                <option value="urgent">Urgent</option>
                <option value="persuasive">Persuasive</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                  Generate Content
                </>
              )}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Generated Content</h2>
            {generatedContent && !generatedContent.error && (
              <button
                onClick={() => {
                  const text =
                    generatedContent.title +
                      "\n\n" +
                      generatedContent.content || generatedContent;
                  copyToClipboard(text);
                }}
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Copy All
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <svg
                  className="animate-spin h-12 w-12 text-primary mx-auto"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <p className="text-slate-500 mt-4">Generating content...</p>
              </div>
            </div>
          ) : generatedContent?.error ? (
            <div className="text-center py-12 text-red-500">
              {generatedContent.error}
            </div>
          ) : generatedContent ? (
            <div className="space-y-4">
              {generatedContent.title && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">
                    {generatedContent.title}
                  </h3>
                </div>
              )}
              {generatedContent.headline && (
                <div className="bg-slate-50 p-3 rounded">
                  <span className="text-xs text-slate-500">Headline: </span>
                  <span className="font-medium">
                    {generatedContent.headline}
                  </span>
                </div>
              )}
              {generatedContent.content && (
                <div className="prose max-w-none">
                  {generatedContent.content.split("\n").map((p, i) => (
                    <p key={i} className="mb-3 text-slate-700">
                      {p}
                    </p>
                  ))}
                </div>
              )}
              {generatedContent.variations && (
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">
                    Ad Variations
                  </h4>
                  {generatedContent.variations.map((v, i) => (
                    <div
                      key={i}
                      className="bg-slate-50 p-3 rounded mb-2 relative"
                    >
                      <p className="text-slate-700 pr-16">{v}</p>
                      <button
                        onClick={() => copyToClipboard(v)}
                        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {generatedContent.hashtags && (
                <div className="flex flex-wrap gap-2">
                  {generatedContent.hashtags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {typeof generatedContent === "string" && (
                <div className="prose max-w-none">
                  {generatedContent.split("\n").map((p, i) => (
                    <p key={i} className="mb-3 text-slate-700">
                      {p}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <svg
                className="w-16 h-16 mx-auto text-slate-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <p>Enter details and generate content</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
