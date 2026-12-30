
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.VAAYA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "VAAYA_API_KEY Vercel में नहीं मिली"
    });
  }

  try {
    const rounds = Array.isArray(req.body?.rounds)
      ? req.body.rounds.slice(0, 100)
      : [];

    if (rounds.length < 5) {
      return res.status(400).json({
        error: "कम से कम 5 rounds जरूरी हैं"
      });
    }

    const prompt =
      "Analyze these historical Aviator multipliers. " +
      "Give sample size, average, median, and percentages reaching " +
      "2x, 5x, 10x and 15x. Explain recent trends and limitations. " +
      "Do not predict or guarantee the next round. " +
      "Past outcomes do not determine future outcomes. Data: " +
      JSON.stringify(rounds);

    const response = await fetch(
      "https://vaaya.ai/api/llm/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "vaaya/free",
          messages: [
            {
              role: "system",
              content: "You are a careful statistics analyst. Never claim to predict gambling outcomes."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.2
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: data?.error?.message || "Vaaya API request failed"
      });
    }

    return res.status(200).json({
      model: "vaaya/free",
      analysis: data?.choices?.[0]?.message?.content || ""
    });

  } catch (error) {
    return res.status(502).json({
      error: "Vaaya connection failed"
    });
  }
};
