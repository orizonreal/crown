import http from "node:http";
import next from "next";
export const received = [];
export async function serve() {
  const crm = http.createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    received.push(JSON.parse(body));
    await new Promise((r) => setTimeout(r, 250));
    res.end(JSON.stringify({ ok: true }));
  });
  await new Promise((r) => crm.listen(0, "127.0.0.1", r));
  process.env.LEAD_ENDPOINT = "http://127.0.0.1:" + crm.address().port;
  const app = next({ dev: false, hostname: "127.0.0.1" });
  await app.prepare();
  const server = http.createServer(app.getRequestHandler());
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    base: "http://127.0.0.1:" + server.address().port,
    close: async () => {
      server.close();
      crm.close();
      await app.close();
    },
  };
}
