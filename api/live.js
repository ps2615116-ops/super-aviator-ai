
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
      "https://api.gamedata365.com/v1/crash/live?game=aviator",
      {
        method: "GET",
        headers: {
          "X-API-Key": apiKey,
          "Accept": "application/json"
        },
        cache: "no-store"
      }
    );

    const raw = await response.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      return res.status(502).json({
        error: "GameData365 ने JSON नहीं भेजा",
        details: raw.slice(0, 200)
      });
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || "Live API request failed"
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(502).json({
      error: "Live API connection failed",
      details: error.message
    });
  }
};

