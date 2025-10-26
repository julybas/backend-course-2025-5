const { program } = require("commander");
const fs = require("fs");
const http = require("http");

program
  .requiredOption("-H, --host <host>", "server host")
  .requiredOption("-p, --port <port>", "server port")
  .requiredOption("-c, --cache <path>", "path to directory");

program.parse(process.argv);
const options = program.opts();

if (!fs.existsSync(options.cache)) {
  fs.mkdirSync(options.cache, { recursive: true });
  console.log("Directory was successfully created!");
}

const fsp = fs.promises;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${options.host}:${options.port}`);
  const code = url.pathname.slice(1);
  const filePath = `${options.cache}/${code}.jpg`;

  try {
    switch (req.method) {
      case "GET": {
        const data = await fsp.readFile(filePath);
        res.writeHead(200, { "Content-Type": "image/jpeg" });
        res.end(data);
        break;
      }

      default: {
        res.writeHead(405);
        res.end("Method Not Allowed");
      }
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      res.writeHead(404);
      res.end("Not Found");
    } else {
      res.writeHead(500);
      res.end("Internal Server Error");
    }
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}/`);
  console.log(`Cache-directory: ${fs.realpathSync(options.cache)}`);
});
