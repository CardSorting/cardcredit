import { GoogleGenAI, Modality } from "@google/genai";

// Helper to strip data URL prefix
const stripBase64Prefix = (base64Str: string) => {
  return base64Str.replace(/^data:image\/\w+;base64,/, "");
};

// Helper to determine mime type
const getMimeType = (base64Str: string) => {
  const match = base64Str.match(/^data:(image\/\w+);base64,/);
  return match ? match[1] : 'image/png'; // Default to png if unknown
};

export const generateEditedImage = async (
  baseImageBase64: string,
  overlayImageBase64: string | null,
  prompt: string
): Promise<string> => {
  
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Construct parts array
  const parts: any[] = [];

  // 1. Base Image
  parts.push({
    inlineData: {
      mimeType: getMimeType(baseImageBase64),
      data: stripBase64Prefix(baseImageBase64),
    },
  });

  // 2. Overlay Image (if provided)
  if (overlayImageBase64) {
    parts.push({
      inlineData: {
        mimeType: getMimeType(overlayImageBase64),
        data: stripBase64Prefix(overlayImageBase64),
      },
    });
  }

  // 3. Text Prompt
  parts.push({
    text: prompt,
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Nano Banana
      contents: {
        parts: parts,
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    // Extract the image from the response
    const generatedPart = response.candidates?.[0]?.content?.parts?.[0];
    
    if (generatedPart?.inlineData?.data) {
       // Depending on the model response, the mimetype might be in the response or assumed.
       // The SDK usually returns standard inlineData.
       return `data:image/png;base64,${generatedPart.inlineData.data}`;
    } else {
       throw new Error("No image data received from the model.");
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate image via Gemini API.");
  }
};