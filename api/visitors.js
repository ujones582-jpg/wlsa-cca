// Vercel serves this file at /api/visitors, outside the static dist/ folder.
module.exports = async function visitors(req, res) {
  function send(status, body) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      status === 200 ? "public, max-age=0, s-maxage=300" : "no-store",
    );
    res.end(req.method === "HEAD" ? undefined : JSON.stringify(body));
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return send(405, { error: "method_not_allowed" });
  }

  const { VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_TEAM_ID } = process.env;
  if (!VERCEL_TOKEN || !VERCEL_PROJECT_ID) {
    return send(503, { error: "analytics_not_configured" });
  }

  // Always query the configured project, regardless of the incoming URL.
  const url = new URL("https://api.vercel.com/v1/query/web-analytics/visits/count");
  url.searchParams.set("projectId", VERCEL_PROJECT_ID);
  if (VERCEL_TEAM_ID) url.searchParams.set("teamId", VERCEL_TEAM_ID);

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error("Web Analytics returned HTTP", response.status);
      return send(502, { error: "analytics_unavailable" });
    }

    const { data } = await response.json();
    const count = data?.visitors;
    if (!Number.isSafeInteger(count) || count < 0) {
      return send(502, { error: "analytics_unavailable" });
    }
    return send(200, { visitors: count });
  } catch {
    return send(502, { error: "analytics_unavailable" });
  }
};
