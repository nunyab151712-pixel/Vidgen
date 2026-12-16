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

    let image = null;
    if (img) {
      image = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const el = new Image();
          el.onload = () => {
            const max = 1024;
            const scale = Math.min(1, max / Math.max(el.width, el.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(el.width * scale);
            canvas.height = Math.round(el.height * scale);
            canvas.getContext("2d").drawImage(el, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
          };
          el.src = reader.result;
        };
        reader.readAsDataURL(img);
      });
    }

    const res = await fetch("/api/gen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, image }),
    });
    const data = await res.json();

    if (data.error) { setStatus(data.error); return; }
    if (!data.id) { setStatus("No job id came back"); return; }

    setStatus("Generating... this takes a minute or two");

    const timer = setInterval(async () => {
      const s = await fetch(`/api/status?id=${data.id}`).then((r) => r.json());
      if (s.url) {
        clearInterval(timer);
        setStatus("Done");
        setOut(s.url);
      } else if (s.error) {
        clearInterval(timer);
        setStatus(s.error);
      } else if (s.raw) {
        setStatus("Waiting... " + JSON.stringify(s.raw));
      }
    }, 5000);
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
      <p style={{ wordBreak: "break-all", fontSize: 13 }}>{status}</p>
      {out && <video src={out} controls style={{ width: "100%", marginTop: 20 }} />}
    </div>
  );
}
