# Kanji2Myanmar OCR

A web application that extracts Japanese Kanji from images, identifies their Hiragana readings, and provides accurate Myanmar (Burmese) translations in a CSV format.

## Features

- **OCR Extraction**: Identifies Japanese Kanji text from uploaded images using Google Gemini 2.5 Flash.
- **Accurate Translation**: Generates context-aware Myanmar translations and Hiragana readings.
- **CSV Export**: easy-to-copy or download CSV output.

## Project Structure

- **index.html**: The main entry point of the application.
- **index.tsx**: The React application root.
- **App.tsx**: Main component managing the upload and extraction workflow.
- **services/geminiService.ts**: Handles interactions with the Google Gemini API.
- **components/**: UI components (ImageUploader, ResultDisplay, Button).

## How to Run

1. **Prerequisites**
   - A modern web browser.
   - A Google Gemini API Key (get one from [Google AI Studio](https://aistudio.google.com/)).

2. **Configuration (Important)**
   - This application requires a valid API Key to function.
   - Open `services/geminiService.ts`.
   - Locate the initialization of the AI client:
     ```typescript
     const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
     ```
   - **Modification Required**: 
     - If you are running this in a standard development environment (like Vite or Webpack), ensure your `API_KEY` is defined in your `.env` file.
     - If you are running this code directly or in a sandbox that doesn't inject environment variables automatically, you may need to replace `process.env.API_KEY` with your actual API key string:
       ```typescript
       // Example for local testing only:
       const ai = new GoogleGenAI({ apiKey: "YOUR_ACTUAL_KEY_HERE" });
       ```

3. **Running the App**
   - If using a modern bundler (Vite, Parcel), run your start command (e.g., `npm run dev`).
   - If using a static file server, serve the root directory and open `index.html`. *Note: A compiler/transpiler for TypeScript/JSX is required for the `.tsx` files to run in the browser.*
