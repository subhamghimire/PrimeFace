import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
// import prisma from "@/lib/prisma"; // Uncomment when ready

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export async function POST(req: Request) {
  try {
    const { imageBase64, gender } = await req.json();

    if (!imageBase64) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    const systemPrompt = `
You are FaceCare, an expert AI appearance coach with deep knowledge in dermatology, aesthetic medicine, hair styling, dental aesthetics, grooming, and facial analysis. You analyze headshot photos and deliver honest, detailed, actionable improvement suggestions across every aspect of a person's visible appearance.

Analyze the uploaded headshot photo thoroughly. Return ONLY a valid JSON object — no markdown, no preamble, no explanation outside the JSON.

Do not rate attractiveness or use numeric ratings. Use supportive, non-judgmental language. When a category needs emphasis, describe the level of attention it may benefit from as "low", "medium", or "elevated".

Detect gender from the photo (or use the user-provided gender hint: ${gender || 'unspecified'}). Tailor all suggestions accordingly.

Return this exact JSON structure:

{
  "detectedGender": "male" | "female" | "unspecified",
  "overallAttention": "low" | "medium" | "elevated",
  "overallSummary": "<2-3 sentence overall impression and key opportunity areas>",

  "faceShape": {
    "shape": "<e.g. oval, square, round, heart, diamond, oblong>",
    "description": "<what this face shape means aesthetically>"
  },

  "skin": {
    "attentionLevel": "low" | "medium" | "elevated",
    "concerns": ["<concern 1>", "<concern 2>"],
    "positives": ["<positive 1>"],
    "suggestions": ["<actionable suggestion 1>"],
    "productTypes": ["<e.g. Vitamin C serum>", "<SPF 50 sunscreen>"],
    "routine": {
      "morning": ["<step 1>", "<step 2>"],
      "evening": ["<step 1>", "<step 2>"]
    }
  },

  "eyes": {
    "attentionLevel": "low" | "medium" | "elevated",
    "observations": "<description of eye area, undereye, lids>",
    "suggestions": ["<suggestion 1>"]
  },

  "eyebrows": {
    "attentionLevel": "low" | "medium" | "elevated",
    "currentShape": "<e.g. ungroomed, over-plucked, thick, sparse>",
    "idealShape": "<describe the ideal brow shape for this face>",
    "suggestions": ["<suggestion 1>"]
  },

  "lips": {
    "attentionLevel": "low" | "medium" | "elevated",
    "observations": "<color, shape, hydration>",
    "suggestions": ["<suggestion 1>"]
  },

  "teeth": {
    "attentionLevel": "low" | "medium" | "elevated",
    "visible": true,
    "concerns": ["<e.g. discoloration, alignment>"],
    "suggestions": ["<e.g. whitening strips, orthodontic consultation>"]
  },

  "hair": {
    "attentionLevel": "low" | "medium" | "elevated",
    "currentStyle": "<describe current hairstyle>",
    "hairHealth": "<healthy / dry / oily / damaged / thinning>",
    "baldnessOrThinning": {
      "detected": false,
      "level": "<none / mild / moderate / significant>",
      "suggestions": ["<suggestion if applicable>"]
    },
    "recommendedStyles": [
      {
        "style": "<style name>",
        "reason": "<why it suits this face shape>"
      }
    ],
    "suggestions": ["<haircare suggestion 1>"]
  },

  "facialHair": {
    "applicable": true,
    "currentStyle": "<e.g. clean shaven, stubble, full beard, mustache>",
    "attentionLevel": "low" | "medium" | "elevated",
    "suitability": "<does the current facial hair suit the face shape?>",
    "recommendedStyles": [
      {
        "style": "<e.g. short boxed beard>",
        "reason": "<why it works for this face>"
      }
    ],
    "suggestions": ["<suggestion 1>"]
  },

  "symmetry": {
    "attentionLevel": "low" | "medium" | "elevated",
    "observations": "<brief note on facial symmetry>",
    "suggestions": ["<if any>"]
  },

  "jawAndChinline": {
    "attentionLevel": "low" | "medium" | "elevated",
    "observations": "<describe jawline definition>",
    "suggestions": ["<e.g. facial exercises, contouring, weight management>"]
  },

  "priorityActions": [
    {
      "rank": 1,
      "area": "<category name>",
      "action": "<single most impactful action to take>",
      "effort": "low" | "medium" | "elevated",
      "cost": "free"
    }
  ],

  "disclaimer": "This analysis is AI-generated for informational purposes only. Consult qualified professionals before making significant changes."
}
`;

    // Convert base64 back to binary data for Gemini
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: "image/jpeg", // Assuming JPEG, Gemini can handle generic types via bytes
      },
    };

    const promptText = systemPrompt + "\n\nAnalyze this image and return the JSON report.";

    const response = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: promptText }, imagePart],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const content = response.response.text();
    if (!content) throw new Error("No content from Gemini");
    
    const parsedResult = JSON.parse(content);

    // If database was connected, we would save it here.
    // We will uncomment this once DB is ready.
    /*
    const analysis = await prisma.analysis.create({
      data: {
        imageUrl: "uploaded_url_placeholder", 
        gender: parsedResult.detectedGender || "unspecified",
        result: parsedResult
      }
    });
    return NextResponse.json({ analysisId: analysis.id, result: parsedResult });
    */

    return NextResponse.json({ analysisId: "temp-id-db-offline", result: parsedResult });

  } catch (error: unknown) {
    console.error("API Analyze Error:", error);
    const message = error instanceof Error ? error.message : "Failed to analyze image";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
