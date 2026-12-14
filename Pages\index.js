import { useState } from "react";

export default function Home() {
  const [img, setImg] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [out, setOut] = useState(null);
  const [status, setStatus] = useState("");

  async function generate() {
    if (!prompt) return;
    setOut(null);
    setStatus("Submitting...");

    const form = new FormData();
    if (img) form.append("image", img);
    form.append("prompt", prompt);

    const res = await fetch("/api/gen", { method: "POST", body: form });
    const data = await res.json();

    if (data.error) { setStatus(data.error); return; }
    setStatus("Done");
    setOut(data.url);
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 500, margin: "auto" }}>
      <h2>VidGen</h2>
      <input type="file" accept="image/*" onChange={(e) => setImg(e.target.files[0])} />
      <textarea
        placeholder="prompt..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        style={{ width: "100%", height: 80, marginTop: 10 }}
      />
      <button onClick={generate} style={{ marginTop: 10, padding: 10 }}>
        Generate
      </button>
      <p>{status}</p>
      {out && <video src={out} controls style={{ width: "100%", marginTop: 20 }} />}
    </div>
  );
}
