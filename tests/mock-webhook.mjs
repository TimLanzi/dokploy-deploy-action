import { createWriteStream } from "node:fs"
import { writeFile } from "node:fs/promises"
import { pipeline } from "node:stream/promises"
import { createServer } from "node:http"

const status = Number.parseInt(process.env.MOCK_STATUS ?? '200', 10)

const server = createServer(async(req, res) => {
  if (req.method === "GET") {
    res.writeHead(204).end();
    return;
  }

  await pipeline(req, createWriteStream('/tmp/payload.json'));

  await writeFile(
    "/tmp/event.txt",
    req.headers['x-github-event'] ?? '',
  );

  res.writeHead(status, { 'content-type': "application/json" });
  res.end(
    JSON.stringify({"message": status >= 400 ? 'failed' : "deployed" }),
    () => server.close(),
  );
})

server.listen(8765, "127.0.0.1");
