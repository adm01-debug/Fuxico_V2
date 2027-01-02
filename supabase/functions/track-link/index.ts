import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { secureErrorResponse } from "../_shared/security-headers.ts";
import { isUrlSafe } from "../_shared/url-validator.ts";
import { CommonTrackLinkSchema } from "../_shared/schemas.ts";
import { publicHandler } from '../_shared/security-middleware.ts';

const TrackLinkSchema = CommonTrackLinkSchema;

type EdgeRuntimeLike = { waitUntil: (promise: Promise<unknown>) => void };

// E205: o clique e registrado depois do redirect quando o runtime suporta
// waitUntil; sem ele, o registro continua aguardado.
async function emSegundoPlano(work: Promise<unknown>): Promise<void> {
  const runtime = (globalThis as { EdgeRuntime?: EdgeRuntimeLike }).EdgeRuntime;
  if (runtime && typeof runtime.waitUntil === "function") {
    runtime.waitUntil(work.catch((e) => console.error("caught:", e)));
  } else {
    await work.catch((e) => console.error("caught:", e));
  }
}

// deno-lint-ignore no-explicit-any
type SupabaseLike = SupabaseClient<any>;

type LinkRow = {
  link_id: string;
  tracking_id?: string;
  original_url: string;
  click_count?: number | null;
};

// 3. Robust Deduplication: Check if there was a "click" event in the last 30 seconds for same link/IP/trackingId
// Increased from 10s to 30s
async function registrarClique(
  supabase: SupabaseLike,
  link: LinkRow,
  trackingId: string | null,
  clientIP: string,
  userAgent: string,
): Promise<void> {
  const dedupeWindow = new Date(Date.now() - 30000).toISOString();
  const { data: recentEvent } = await supabase
    .from("tracking_events")
    .select("id")
    .eq("tracking_id", trackingId || link.tracking_id)
    .eq("event_type", "click")
    .eq("ip_address", clientIP)
    .eq("link_url", link.original_url)
    .gt("created_at", dedupeWindow)
    .maybeSingle();

  if (recentEvent) return;

  const { error: clickRpcError } = await supabase.rpc("increment_link_click_count", { p_link_id: link.link_id });
  if (clickRpcError) {
    await supabase
      .from("tracked_links")
      .update({ click_count: (link.click_count || 0) + 1 })
      .eq("link_id", link.link_id);
  }

  await supabase.from("tracking_events").insert({
    tracking_id: trackingId || link.tracking_id,
    event_type: "click",
    link_url: link.original_url,
    ip_address: clientIP,
    user_agent: userAgent,
    is_self_open: false
  });
}

export const handler = async (req: Request, corsHeaders: Record<string, string>) => {
  try {
    // 1. Detect prefetch
    const purpose = req.headers.get("purpose") || req.headers.get("x-purpose") || req.headers.get("sec-purpose") || "";
    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const userAgent = req.headers.get("user-agent") || "";
    
    const url = new URL(req.url);
    const linkId = url.searchParams.get("l") || url.searchParams.get("linkId");
    const trackingId = url.searchParams.get("t") || url.searchParams.get("trackingId") || url.searchParams.get("tp");

    const validation = TrackLinkSchema.safeParse({ linkId, trackingId });
    if (!validation.success || !linkId) {
      return secureErrorResponse("Invalid link", 400, corsHeaders);
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

    // E205: um unico round-trip para achar o link; so consulta por id quando o
    // parametro tem formato de UUID (e o primeiro select nao achou nada).
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let link = null;
    const { data: linkByLinkId } = await supabase.from("tracked_links").select("*").eq("link_id", linkId).maybeSingle();
    if (linkByLinkId) {
      link = linkByLinkId;
    } else if (UUID_RE.test(linkId)) {
      const { data: linkById } = await supabase.from("tracked_links").select("*").eq("id", linkId).maybeSingle();
      link = linkById;
    }

    if (!link) return secureErrorResponse("Link not found", 404, corsHeaders);
    if (!isUrlSafe(link.original_url)) {
      return secureErrorResponse("Invalid redirect URL", 400, corsHeaders);
    }

    // If prefetch, just redirect without tracking
    if (purpose === "prefetch" || purpose === "preview") {
      return Response.redirect(link.original_url, 302);
    }

    // 2. Rate limiting
    const rateLimit = await checkRateLimit(clientIP, "track-link", 15, 60); // Reduced from 30 to 15 per minute
    if (!rateLimit.allowed) {
      console.warn(`[RateLimit] Link block for IP: ${clientIP}`);
      return Response.redirect(link.original_url, 302);
    }

    await emSegundoPlano(registrarClique(supabase, link, trackingId, clientIP, userAgent));

    return Response.redirect(link.original_url, 302);
  } catch (_error) {
    console.error("caught:", _error);
    return secureErrorResponse("Internal error", 500, corsHeaders);
  }
}

if (import.meta.main) {
  Deno.serve(publicHandler(handler));
}

