
module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GD365_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API key missing in Vercel" });
  }

  try {
    const response = await fetch(
      "https://api.gamedata365.com/v1/crash/live?game=aviator",
      {
        headers: {
          "X-API-Key": apiKey
        }
      }
    );

    const data = await response.text();
    res.setHeader("Cache-Control", "no-store");
    return res.status(response.status).send(data);

  } catch (error) {
    return res.status(502).json({
      error: "GameData365 connection failed"
    });
  }
};
