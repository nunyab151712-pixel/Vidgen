const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "https://aiapi-pro.com/v1";

export default async function handler(req, res) {
  const { prompt, image } = req.body;

  const payload = {
    model: "cogvideox-flash",
    prompt,
    resolution: "720p",
    duration: 6,
  };
  if (image) payload.image = image;

  const submit = await fetch(`${BASE}/video/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.NOVAI_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const s = await submit.json();

  if (!s.id) return res.status(200).json({ error: JSON.stringify(s) });

  for (let i = 0; i < 60; i++) {
    await sleep(5000);
    const check = await fetch(`${BASE}/video/generations/${s.id}`, {
      headers: { Authorization: `Bearer ${process.env.NOVAI_KEY}` },
    });
    const c = await check.json();

    if (c.status === "succeeded") return res.status(200).json({ url: c.content.video_url });
    if (c.status === "failed") return res.status(200).json({ error: "generation failed" });
  }

  res.status(200).json({ error: "timed out" });
}
