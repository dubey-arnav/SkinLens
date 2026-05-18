// Vercel Serverless Function for SkinLens Gemini analysis
// This keeps the Gemini API key private on the server instead of exposing it
// inside frontend JavaScript.

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/" +
  GEMINI_MODEL +
  ":generateContent";

// Safely parse JSON that Gemini returns as text.
function parseGeminiJsonResponse(responseText) {
  const jsonStart = responseText.indexOf("{");
  const jsonEnd = responseText.lastIndexOf("}") + 1;

  if (jsonStart === -1 || jsonEnd === 0) {
    throw new Error("Gemini response did not include JSON.");
  }

  const jsonText = responseText.slice(jsonStart, jsonEnd);
  const parsedResult = JSON.parse(jsonText);

  if (
    !parsedResult.riskLevel ||
    parsedResult.confidencePercentage === undefined ||
    !parsedResult.recommendation
  ) {
    throw new Error("Gemini response JSON is missing required fields.");
  }

  return {
    riskLevel: parsedResult.riskLevel,
    confidencePercentage: Number(parsedResult.confidencePercentage) || 0,
    recommendation: parsedResult.recommendation,
  };
}

// Vercel calls this function when the frontend sends a request to /api/analyze.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed.",
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Missing GEMINI_API_KEY environment variable.",
      });
    }

    // Vercel usually parses JSON automatically, but this keeps the function
    // beginner-friendly and safe if req.body arrives as a string.
    const body =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body;

    const imageData = body?.imageData;
    const mimeType = body?.mimeType || "image/jpeg";

    if (!imageData) {
      return res.status(400).json({
        error: "No image data was provided.",
      });
    }

    const promptText =
      "You are helping with a student healthcare AI project called SkinLens. " +
      "Analyze visible skin abnormalities in this image only for preliminary educational risk awareness. " +
      "Do not provide a medical diagnosis. Return only valid JSON with these exact keys: " +
      "riskLevel, confidencePercentage, recommendation. " +
      "Use a riskLevel such as Low, Medium, High, or Review Needed. " +
      "Use confidencePercentage as a number from 0 to 100. " +
      "Keep recommendation short and advise consulting a dermatologist for concerns. " +
      "Do not include markdown, code fences, or extra explanation outside the JSON.";

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: promptText,
            },
            {
              inline_data: {
                mime_type: mimeType,
                data: imageData,
              },
            },
          ],
        },
      ],
    };

    const geminiResponse = await fetch(GEMINI_API_URL + "?key=" + apiKey, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();

      console.error("Gemini API request failed.");
      console.error("Status:", geminiResponse.status);
      console.error("Status text:", geminiResponse.statusText);
      console.error("API error details:", errorText);

      return res.status(geminiResponse.status).json({
        error: "Gemini API request failed.",
        details: errorText,
      });
    }

    const geminiData = await geminiResponse.json();
    const responseText = geminiData.candidates?.[0]?.content?.parts
      ?.map(function (part) {
        return part.text || "";
      })
      .join("");

    if (!responseText) {
      return res.status(502).json({
        error: "Gemini returned an empty or invalid response.",
      });
    }

    const aiResult = parseGeminiJsonResponse(responseText);

    return res.status(200).json(aiResult);
  } catch (error) {
    console.error("Serverless analyze function error:", error);

    return res.status(500).json({
      error: "Analysis failed.",
      details: error.message,
    });
  }
};
