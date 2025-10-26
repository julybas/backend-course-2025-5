const { program } = require("commander");
const fs = require("fs");
const http = require("http");
const superagent = require("superagent");

program
  .requiredOption("-H, --host <host>", "server host")
  .requiredOption("-p, --port <port>", "server port")
  .requiredOption("-c, --cache <path>", "path to directory");

program.parse(process.argv);
const options = program.opts();

const fsp = fs.promises;

if (!fs.existsSync(options.cache)) {
  fs.mkdirSync(options.cache, { recursive: true });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${options.host}:${options.port}`);
  const code = url.pathname.slice(1);
  const filePath = `${options.cache}/${code}.jpg`;

  try {
    switch (req.method) {
      case "GET": {
        try {
          const data = await fsp.readFile(filePath);
          res.writeHead(200, { "Content-Type": "image/jpeg" });
          res.end(data);
        } catch {
          // Якщо файлу нема в кеші запит на http.cat
          try {
            const response = await superagent
              .get(`https://http.cat/${code}`)
              .responseType("buffer");

            await fsp.writeFile(filePath, response.body);

            res.writeHead(200, { "Content-Type": "image/jpeg" });
            res.end(response.body);
          } catch {
            res.writeHead(404);
            res.end("Not Found");
          }
        }
        break;
      }

      case "PUT": {
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const body = Buffer.concat(chunks);
        await fsp.writeFile(filePath, body);
        res.writeHead(201);
        res.end("Created");
        break;
      }

      case "DELETE": {
        await fsp.unlink(filePath);
        res.writeHead(200);
        res.end("Deleted");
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
