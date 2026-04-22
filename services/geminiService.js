const { GoogleGenAI } = require("@google/genai");
const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
const symptomAnalysisSchema = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Brief plain-language summary of the user symptoms.",
    },
    possibleConditions: {
      type: "array",
      description: "General possible conditions, not definitive diagnosis.",
      items: {
        type: "string",
      },
    },
    recommendedSpecialization: {
      type: "string",
      description:
        "Best matching medical specialization from our allowed list.",
      enum: [
        "Cardiologist",
        "Dermatologist",
        "Neurologist",
        "Pediatrician",
        "Gynecologist",
        "Orthopedic",
        "ENT",
        "Gastroenterologist",
        "Psychiatrist",
        "General Physician",
        "Pulmonologist",
        "Endocrinologist",
        "Urologist",
        "Oncologist",
        "Ophthalmologist",
      ],
    },
    urgencyLevel: {
      type: "string",
      enum: ["low", "medium", "high"],
      description: "Estimated urgency level.",
    },
    advice: {
      type: "string",
      description: "Short practical advice for the user.",
    },
    emergencyWarning: {
      type: "boolean",
      description:
        "True only if the symptoms may require urgent in-person evaluation.",
    },
  },
  required: [
    "summary",
    "possibleConditions",
    "recommendedSpecialization",
    "urgencyLevel",
    "advice",
    "emergencyWarning",
  ],
  additionalProperties: false,
};

exports.analyzeSymptomsWithGemini = async (symptomsText) => {
  const prompt = `
You are a medical triage assistant for a doctor discovery platform.

Rules:
- Do NOT say this is a confirmed diagnosis.
- Give only general educational guidance.
- Map the user's symptoms to exactly one specialization from the allowed enum.
- If symptoms suggest emergency risk, set emergencyWarning=true.
- Keep the output concise and medically cautious.

User symptoms:
${symptomsText}
`;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: symptomAnalysisSchema,
      temperature: 0.2,
    },
  });

  return JSON.parse(response.text);
};
