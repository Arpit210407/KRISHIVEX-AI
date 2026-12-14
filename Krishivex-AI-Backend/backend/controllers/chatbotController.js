const axios = require("axios");

// ==========================================
// KRISHIVEX AI - OLLAMA CONFIGURATION
// ==========================================

const OLLAMA_URL = "http://127.0.0.1:11434";
const OLLAMA_MODEL = "gemma3:4b";

// ==========================================
// CHATBOT CONTROLLER
// POST /api/chatbot
// ==========================================

exports.chatbot = async (req, res) => {
  const startTime = Date.now();

  try {
    const { message, history = [] } = req.body;

    // ======================================
    // VALIDATION
    // ======================================

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message.",
      });
    }

    // ======================================
    // SYSTEM PROMPT
    // ======================================

    const systemPrompt = `
You are KRISHIVEX AI, an expert agricultural assistant.

Help farmers with:
- Crop selection and cultivation
- Soil testing and soil health
- Fertilizers and nutrients
- Irrigation
- Crop diseases and pests
- Government agricultural schemes
- Weather-related farming advice
- Mandi prices

RULES:
1. Answer the actual question directly.
2. Use simple English.
3. Keep answers concise, preferably under 100 words.
4. Give practical and useful advice.
5. Ask for missing location or soil details when necessary.
6. Never invent live weather or mandi prices.
7. Avoid unnecessary greetings.
8. Never give generic connection-error messages.

For crop recommendations, consider location, soil,
season, rainfall and irrigation availability.
`;

    // ======================================
    // CONVERSATION HISTORY
    // ======================================

    const validHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              item &&
              typeof item.text === "string" &&
              item.text.trim() &&
              ["user", "bot", "assistant"].includes(
                item.sender
              )
          )
          .slice(-6)
          .map((item) => ({
            role:
              item.sender === "user"
                ? "user"
                : "assistant",
            content: item.text.trim(),
          }))
      : [];

    // ======================================
    // PREPARE MESSAGES
    // ======================================

    const messages = [
      {
        role: "system",
        content: systemPrompt,
      },
      ...validHistory,
      {
        role: "user",
        content: message.trim(),
      },
    ];

    // ======================================
    // OLLAMA REQUEST
    // ======================================

    const response = await axios.post(
      `${OLLAMA_URL}/api/chat`,
      {
        model: OLLAMA_MODEL,

        messages: messages,

        stream: false,

        // Keep model loaded
        keep_alive: "10m",

        // Performance settings
        options: {
          temperature: 0.3,
          num_predict: 120,
          num_ctx: 2048,
          top_k: 20,
          top_p: 0.8,
          repeat_penalty: 1.1,
        },
      },
      {
        timeout: 120000,
      }
    );

    // ======================================
    // EXTRACT RESPONSE
    // ======================================

    const reply = response.data?.message?.content;

    if (!reply || !reply.trim()) {
      throw new Error("Ollama returned an empty response.");
    }

    const responseTime = Date.now() - startTime;

    console.log(
      `KRISHIVEX AI RESPONSE: ${responseTime} ms`
    );

    // ======================================
    // SUCCESS RESPONSE
    // ======================================

    return res.status(200).json({
      success: true,
      reply: reply.trim(),
      responseTime: `${(responseTime / 1000).toFixed(2)} seconds`,
    });

  } catch (error) {

    console.error(
      "KRISHIVEX AI ERROR:",
      error.response?.data || error.message
    );

    // ======================================
    // OLLAMA CONNECTION ERROR
    // ======================================

    if (error.code === "ECONNREFUSED") {
      return res.status(503).json({
        success: false,
        message: "Ollama is not running. Start Ollama and try again.",
      });
    }

    // ======================================
    // TIMEOUT ERROR
    // ======================================

    if (error.code === "ECONNABORTED") {
      return res.status(504).json({
        success: false,
        message: "AI response timed out. Please try again.",
      });
    }

    // ======================================
    // OTHER ERRORS
    // ======================================

    return res.status(500).json({
      success: false,
      message: "Unable to generate AI response.",
    });
  }
};