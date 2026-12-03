// Yalla Dahab : lance tout de suite l'action GitHub « Pages de partage » (dossier stay/)
// dès qu'une annonce publiée est créée, modifiée ou retirée. Sans ça, la page /stay/<nom>
// n'apparaît qu'au prochain passage automatique de GitHub, qui peut prendre plusieurs heures,
// et Facebook affiche alors « Page not found ».
// Appelée par la base (voir supabase/share-pages.sql), avec le même mot de passe que notify-listing.
// Seul secret à ajouter à la main : GH_DISPATCH_TOKEN (jeton GitHub, droit « Actions : lecture et écriture »).
import { createClient } from "jsr:@supabase/supabase-js@2";

const REPO = "salome08/yalladahab";
const WORKFLOW = "share-pages.yml";

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  const { data: secret } = await supabase.rpc("notify_secret");
  if (!secret || req.headers.get("x-notify-secret") !== secret) return new Response("forbidden", { status: 403 });

  const token = Deno.env.get("GH_DISPATCH_TOKEN");
  if (!token) return Response.json({ skipped: "GH_DISPATCH_TOKEN missing" });

  const res = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "yalla-dahab-share-pages",
    },
    body: JSON.stringify({ ref: "main" }),
  });
  const out = await res.text();
  if (!res.ok) console.error("GitHub", res.status, out);
  return Response.json({ github: res.status }, { status: res.ok ? 200 : 502 });
});
