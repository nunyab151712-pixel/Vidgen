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
  return res.status(200).json({ id: s.id });
}
