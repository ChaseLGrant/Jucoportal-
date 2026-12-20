export function videoEmbed(url: string): { kind: "youtube" | "vimeo" | "link"; src: string; label: string } {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\.|^m\./, "");
    if (h === "youtube.com" || h === "youtu.be" || h === "youtube-nocookie.com") {
      let id = h === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") || "";
      if (!id) { const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/); if (m) id = m[1]; }
      if (id) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, label: "YouTube" };
    }
    if (h === "vimeo.com" || h === "player.vimeo.com") {
      const m = u.pathname.match(/(\d{6,})/);
      if (m) return { kind: "vimeo", src: `https://player.vimeo.com/video/${m[1]}`, label: "Vimeo" };
    }
    const label = h.includes("hudl") ? "Hudl" : h.includes("x.com") || h.includes("twitter") ? "X" : h.includes("instagram") ? "Instagram" : h;
    return { kind: "link", src: url, label };
  } catch { return { kind: "link", src: url, label: "Video" }; }
}
export const isUrl = (s: string) => /^https?:\/\/[^\s]+\.[^\s]+/.test(s);
