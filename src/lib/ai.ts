/**
 * AI helper — calls Google Gemini directly from the browser.
 * Set VITE_GEMINI_API_KEY in your .env file.
 *
 * If you don't have a Gemini key yet:
 *   https://aistudio.google.com/app/apikey  (free tier available)
 */

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

const SYSTEM_PROMPT =
  "You give concise, practical advice for Indian street vendors. " +
  "Use plain language. Respond with 3-5 short bullet points, then a 1-line summary reason. " +
  "No emojis, no marketing language.";

export async function getStockInsights(params: {
  city: string;
  month: string;
  unsoldStock?: string;
}): Promise<string> {
  if (!GEMINI_KEY) {
    return (
      "AI recommendations are not configured.\n" +
      "Add VITE_GEMINI_API_KEY to your .env file.\n" +
      "Get a free key at: https://aistudio.google.com/app/apikey"
    );
  }

  const userPrompt = params.unsoldStock
    ? `I have this unsold stock in ${params.city} (${params.month}): ${params.unsoldStock}. ` +
      "Suggest concrete, practical ways to reduce waste TODAY — discount strategies, bundles, local restaurants/canteens, donation channels."
    : `I sell fruits and vegetables on a street cart in ${params.city}. This month is ${params.month}. ` +
      "Suggest which produce will see the highest local demand this week and why. Be specific to the season and region.";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
      }),
    }
  );

  if (!res.ok) {
    if (res.status === 429) throw new Error("Too many requests. Please wait a moment and try again.");
    if (res.status === 400) throw new Error("Invalid Gemini API key. Check VITE_GEMINI_API_KEY in .env.");
    throw new Error(`AI error ${res.status}`);
  }

  const json = await res.json();
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response received.";
}