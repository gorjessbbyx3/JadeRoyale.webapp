const express = require("express");
const path = require("path");
const fs = require("fs");
const { execSync } = require("child_process");

const app = express();
const PORT = 5000;

const distPath = path.join(__dirname, "dist");
const indexHtml = path.join(distPath, "index.html");

async function ensureBuild() {
  if (!fs.existsSync(indexHtml)) {
    console.log("Web build not found. Building now...");
    try {
      execSync("npx expo export --platform web", { 
        stdio: "inherit",
        env: { ...process.env }
      });
      console.log("Build complete!");
    } catch (error) {
      console.error("Build failed:", error.message);
      process.exit(1);
    }
  } else {
    console.log("Using existing web build from dist/");
  }
}

async function startServer() {
  await ensureBuild();

  app.use(express.static(distPath, {
    maxAge: "1d",
    etag: true
  }));

  app.get("*", (req, res) => {
    res.sendFile(indexHtml);
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Jade Royale web app running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
