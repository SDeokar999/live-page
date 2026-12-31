/* Opens the locked page. The key is the part of the link after "#": a browser never sends that part to a server, so what is stored on
   GitHub cannot be read without the full link. The page then reads Delta India's public prices itself. */
(async () => {
  const say = text => { const p = document.getElementById("note"); if (p) p.textContent = text; };
  const key = new URLSearchParams(location.hash.slice(1)).get("k");
  if (!key) return say("This page opens only with its full link.");
  const unbase64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  let code;
  try {
    const aes = await crypto.subtle.importKey("raw", unbase64(key), "AES-GCM", false, ["decrypt"]);
    const r = await fetch(`page.txt?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) throw new Error("GitHub gave no copy; try again in a few minutes");
    const bytes = unbase64((await r.text()).trim());
    let plain;
    try { plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, aes, bytes.slice(12)); }
    catch (e) { throw new Error("this link does not open the copy that is on GitHub"); }
    code = JSON.parse(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  } catch (e) {
    return say(`Could not open the page: ${e.message || "the link is not complete"}.`);
  }
  document.title = code.title;
  const style = document.createElement("style");
  style.textContent = code.css;
  document.head.append(style);
  document.body.innerHTML = code.body;
  const s = document.createElement("script");
  s.textContent = code.script;
  document.body.append(s);
})();
