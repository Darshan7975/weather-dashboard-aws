// Runs the same Lambda handler on your laptop, so you can test without AWS.
import http from "node:http";
import { handler } from "./src/handler.js";

const PORT = 3000;
const ROUTES = ["/api/weather", "/api/cities"];

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    if (!ROUTES.includes(url.pathname)) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Not found" }));
      return;
    }

    // A small version of the event that API Gateway would send
    const event = {
      rawPath: url.pathname,
      queryStringParameters: Object.fromEntries(url.searchParams),
    };
    const result = await handler(event);
    res.writeHead(result.statusCode, result.headers);
    res.end(result.body);
  })
  .listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
