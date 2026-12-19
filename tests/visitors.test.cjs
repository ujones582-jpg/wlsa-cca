const assert = require("node:assert/strict");
const test = require("node:test");
const visitors = require("../api/visitors.js");

function setup(t, reply) {
  const original = process.env;
  process.env = {
    ...original,
    VERCEL_PROJECT_ID: "prj_clubs",
    VERCEL_TEAM_ID: "team_school",
    VERCEL_TOKEN: "test-only",
  };
  t.after(() => { process.env = original; });
  return t.mock.method(globalThis, "fetch", reply);
}

async function request(method = "GET") {
  const res = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    end(body) { this.body = body && JSON.parse(body); },
  };
  await visitors({ method, url: "/api/visitors?projectId=other" }, res);
  return res;
}

test("GET queries the configured project and exposes only visitors", async (t) => {
  const query = setup(t, async () =>
    Response.json({ data: { visitors: 42, pageviews: 101 } }),
  );
  const res = await request();
  const [url, options] = query.mock.calls[0].arguments;
  assert.equal(url.href, "https://api.vercel.com/v1/query/web-analytics/visits/count?projectId=prj_clubs&teamId=team_school");
  assert.equal(options.headers.Authorization, "Bearer test-only");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { visitors: 42 });
  assert.match(res.headers["Cache-Control"], /s-maxage=300/);
});

test("zero visitors is valid, and HEAD has no body", async (t) => {
  setup(t, async () => Response.json({ data: { visitors: 0 } }));
  assert.deepEqual((await request()).body, { visitors: 0 });
  const head = await request("HEAD");
  assert.equal(head.statusCode, 200);
  assert.equal(head.body, undefined);
});

test("rejects other methods and missing credentials before querying", async (t) => {
  const query = setup(t, assert.fail);
  const post = await request("POST");
  assert.equal(post.statusCode, 405);
  assert.equal(post.headers.Allow, "GET, HEAD");
  delete process.env.VERCEL_TOKEN;
  const res = await request();
  assert.equal(res.statusCode, 503);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.equal(query.mock.callCount(), 0);
});

test("upstream failures never become cached counts or expose upstream data", async (t) => {
  t.mock.method(console, "error", () => {});
  const responses = [
    new Response("private details", { status: 403 }),
    new Response("invalid JSON"),
    Response.json({ data: { pageviews: 10 } }),
    Response.json({ data: { visitors: -1 } }),
    new Error("connection lost"),
  ];
  setup(t, async () => {
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  while (responses.length) {
    const res = await request();
    assert.equal(res.statusCode, 502);
    assert.deepEqual(res.body, { error: "analytics_unavailable" });
    assert.equal(res.headers["Cache-Control"], "no-store");
  }
});
