import { GoogleGenAI, Type } from "@google/genai";
import { AppConfig, GeneratedCode } from "../types";

const parseJson = (text: string) => {
    try {
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start === -1 || end === -1) return null;
        return JSON.parse(text.substring(start, end + 1));
    } catch (e) {
        console.error("Failed to parse JSON", e);
        return null;
    }
}

export const generateAndroidCode = async (config: AppConfig): Promise<GeneratedCode> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert Android Developer. I need you to generate the source code for a simple Android WebView wrapper application.
    
    App Details:
    - Name: ${config.appName}
    - Package: ${config.packageName}
    - URL to load: ${config.url}
    - Orientation: ${config.orientation}
    - Permissions needed: ${JSON.stringify(config.permissions)}

    Configuration Logic for WebView Settings:
    1. If "Fit to Screen" is ${config.fitToScreen}:
       - You MUST call 'settings.setUseWideViewPort(true)'
       - You MUST call 'settings.setLoadWithOverviewMode(true)'
    2. If "Enable Zoom" is ${config.enableZoom}:
       - You MUST call 'settings.setBuiltInZoomControls(true)'
       - You MUST call 'settings.setDisplayZoomControls(false)' (hides the ugly buttons)
    
    Please generate the content for three files:
    1. 'AndroidManifest.xml': Include all requested permissions, the application label, and the main activity declaration. Handle the orientation.
    2. 'MainActivity.java': A Java Activity that extends AppCompatActivity. It should configure a WebView with JavaScript enabled, DomStorage enabled, and handle back button navigation (WebView.canGoBack). It MUST implement the configuration logic for "Fit to Screen" and "Enable Zoom" defined above.
    3. 'build.gradle': A simple app-level build.gradle (Kotlin DSL) with dependencies for appcompat and webkit.

    Return the response as a JSON object with keys: "manifest", "mainActivity", "gradle". 
    Do not use markdown code blocks in the JSON values, just the raw string content.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                manifest: { type: Type.STRING },
                mainActivity: { type: Type.STRING },
                gradle: { type: Type.STRING }
            }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const json = parseJson(text);
    
    if (!json) {
        // Fallback if JSON parsing fails (rare with schema, but possible)
        return {
            manifest: "<!-- Error generating code -->",
            mainActivity: "// Error generating code",
            gradle: "// Error generating code"
        };
    }

    return json as GeneratedCode;

  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};