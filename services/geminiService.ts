import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TranslationItem } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      kanji: {
        type: Type.STRING,
        description: "The identified Kanji word or compound.",
      },
      hiragana: {
        type: Type.STRING,
        description: "The correct Hiragana reading for the Kanji word.",
      },
      myanmar: {
        type: Type.STRING,
        description: "The accurate Myanmar (Burmese) translation.",
      },
    },
    required: ["kanji", "hiragana", "myanmar"],
  },
};

/**
 * Converts a File object to a Base64 string for the API.
 */
const fileToPart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        resolve((reader.result as string).split(',')[1]);
      } else {
        reject(new Error("Failed to read file"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const extractJapaneseToMyanmar = async (imageFile: File): Promise<TranslationItem[]> => {
  try {
    const base64Data = await fileToPart(imageFile);

    const prompt = `
      You are an expert linguistic translator specializing in Japanese and Myanmar (Burmese) languages.
      
      Task:
      1. Perform OCR on the provided image to identify Japanese text.
      2. Extract all distinct Kanji words (single characters or compounds/Jukugo). Ignore Hiragana-only particles unless they are part of a specific word or phrase.
      3. For each extracted Kanji word:
         - Provide the correct Hiragana reading (Furigana).
         - Provide an accurate, natural-sounding Myanmar translation. 
      
      Guidelines:
      - Accuracy is the highest priority. Consult internal knowledge bases for dictionaries.
      - Do not guess if the text is illegible; only output confident extractions.
      - Ensure the Myanmar font encoding is standard Unicode.
      - If a word has multiple meanings, choose the one most likely intended by the context of the image or the most common meaning.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: "You are a professional translator. Output only valid JSON based on the requested schema.",
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2, // Low temperature for higher accuracy and determinism
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as TranslationItem[];
      return data;
    }

    throw new Error("No data returned from Gemini.");
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};
