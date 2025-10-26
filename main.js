const { program } = require("commander");
const fs = require("fs");
const http = require("http");
const path = require("path");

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

const server = http.createServer(async (req, res) => {
  res.writeHead(200, { "Content-Type": "application/xml" });
  res.end("The server is running successfully");
});

server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}/`);
  console.log(`Cache-directory: ${path.resolve(options.cache)}`);
});
