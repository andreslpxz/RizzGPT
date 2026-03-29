import { GROQ_API_KEY } from '@env';

const API_URL = "https://api.groq.com/openai/v1/chat/completions";

export const fetchGroqChatResponse = async (messages) => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "Eres RizzGPT. Tu objetivo es ayudar al usuario a responder mensajes de forma carismática, audaz y con ingenio social. No uses frases cliché. Sé breve y usa un tono 'cool' pero inteligente. Usa técnicas de 'Push & Pull', humor ingenioso y análisis de 'Vibe'."
          },
          ...messages
        ],
        temperature: 0.8,
        max_tokens: 5000
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Error calling Groq API");
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Groq API Error:", error);
    throw error;
  }
};
