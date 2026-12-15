const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cors = require("cors");

const router = require("./router");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    optionsSuccessStatus: 200,
  }),
);

app.use("/api", router);

app.use(express.static(path.join(__dirname, "../public")));

const reactIndexFile = path.join(
  __dirname,
  "..",
  "..",
  "frontend",
  "dist",
  "index.html",
);

if (fs.existsSync(reactIndexFile)) {
  app.use(express.static(path.join(__dirname, "..", "..", "frontend", "dist")));

  app.get("*", (_req, res) => {
    res.sendFile(reactIndexFile);
  });
}

app.use(errorHandler);

module.exports = app;
