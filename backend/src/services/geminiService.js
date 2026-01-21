const { GoogleGenerativeAI } = require("@google/generative-ai");

class GeminiService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        if (!this.apiKey) {
            console.warn('WARNING: GEMINI_API_KEY is not set.');
        } else {
            this.genAI = new GoogleGenerativeAI(this.apiKey);
            this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
        }
    }

    async analyzeBusiness(businessData) {
        if (!this.model) {
            console.error("Gemini API Key missing, returning default analysis.");
            return this.getDefaultAnalysis();
        }

        const prompt = `
You are an expert lead generation analyst. Analyze the following local business data and provide specific insights to help sell digital services to them.

Business Data:
Name: ${businessData.name}
Address: ${businessData.address}
Website: ${businessData.website || "N/A"}
Rating: ${businessData.rating || "N/A"} (${businessData.reviews || 0} reviews)
Recent Reviews Samples: ${JSON.stringify(businessData.recent_reviews || [])}

Please output a JSON object ONLY, with the following distinct fields:
1. "category": specific business category (e.g. "Italian Restaurant", "Hair Salon")
2. "missing_assets": array of strings listing missing digital assets (e.g. ["Website", "Instagram", "Google My Business Claim"])
3. "website_issues": array of strings identifying potential website issues if website exists (e.g. "Not mobile responsive", "Slow load", "SSL missing"). If no website, say "No website".
4. "priority_level": "High", "Medium", or "Low".
5. "priority_reason": string explaining the priority assignment.
6. "recommended_services": array of 3-5 services to pitch (e.g. "SEO", "Web Design", "Reputation Management").
7. "lead_quality_score": integer 1-10.
8. "outreach_approach": string suggesting the best angle for outreach (e.g. "Compliment their food but mention the broken link").
9. "pain_point": string identifying their likely biggest problem.

Do not include any markdown formatting (like \`\`\`json) or explanation outside the JSON.
    `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse JSON
            try {
                return JSON.parse(text);
            } catch (parseError) {
                console.error("Error parsing Gemini response:", parseError);
                // Attempt to extract JSON if wrapped in code blocks
                const match = text.match(/\{[\s\S]*\}/);
                if (match) {
                    return JSON.parse(match[0]);
                }
                throw parseError;
            }

        } catch (error) {
            console.error("Gemini Service Error:", error.message);
            return this.getDefaultAnalysis();
        }
    }

    getDefaultAnalysis() {
        return {
            category: "Unknown",
            missing_assets: [],
            website_issues: [],
            priority_level: "Low",
            priority_reason: "Analysis failed",
            recommended_services: [],
            lead_quality_score: 0,
            outreach_approach: "Standard introduction",
            pain_point: "Unknown"
        };
    }
}

module.exports = new GeminiService();
