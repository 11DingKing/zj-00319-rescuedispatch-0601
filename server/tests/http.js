const http = require("http");

function request(baseUrl, method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        let parsed;
        try {
          parsed = data ? JSON.parse(data) : {};
        } catch (e) {
          parsed = { raw: data };
        }
        resolve({
          status: res.statusCode,
          statusCode: res.statusCode,
          body: parsed,
          ok: res.statusCode >= 200 && res.statusCode < 300,
        });
      });
    });

    req.on("error", reject);

    if (body !== null) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

module.exports = {
  request,
  api: (baseUrl) => ({
    get: (path) => request(baseUrl, "GET", path),
    post: (path, body) => request(baseUrl, "POST", path, body),
    put: (path, body) => request(baseUrl, "PUT", path, body),
    delete: (path) => request(baseUrl, "DELETE", path),
  }),
};
