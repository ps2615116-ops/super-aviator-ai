
module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GD365_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "GD365_API_KEY Vercel में सेट नहीं है"
    });
  }

  try {
    const response = await fetch(
      "https://api.gamedata365.com/v1/crash/live",
      {
        headers: {
          "X-API-Key": apiKey,
          "Accept": "application/json"
        },
        cache: "no-store"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || "API request failed"
      });
    }

    const games = Array.isArray(data.games) ? data.games : [];
    const aviator = games.find(
      game => game.game_id === "aviator"
    );

    if (!aviator) {
      return res.status(404).json({
        error: "Aviator data is not present in your API plan",
        games_available: games.map(g => g.game_name)
      });
    }

    return res.status(200).json({
      status: "ok",
      source: "GameData365",
      game: aviator
    });

  } catch (error) {
    return res.status(502).json({
      error: "Live API connection failed",
      details: error.message
    });
  }
};
