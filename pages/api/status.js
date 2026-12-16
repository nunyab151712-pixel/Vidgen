const BASE = "https://aiapi-pro.com/v1";

export default async function handler(req, res) {
  const { id } = req.query;

  const check = await fetch(`${BASE}/video/generations/${id}`, {
    headers: { Authorization: `Bearer ${process.env.NOVAI_KEY}` },
  });
  const c = await check.json();
  if (c.error) return res.status(200).json({ error: JSON.stringify(c.error) });
  if (c.status === "succeeded") return res.status(200).json({ url: c.content.video_url });
  if (c.status === "failed") return res.status(200).json({ error: "generation failed" });
  return res.status(200).json({ pending: true, raw: c });
}
