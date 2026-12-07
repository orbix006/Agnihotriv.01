const fs = require("fs");
const path = require("path");

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (let file of list) {
    if (["node_modules", ".next", ".git", "scratch", "dist", "build"].includes(file)) continue;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (/\.(tsx|ts|jsx|js)$/.test(file)) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(".");
const linkRegex = /href=["'](\/[^"'\s]*)["']/g;
const imgRegex = /src=["'](\/[^"'\s]*)["']/g;

const brokenLinks = [];
const missingImgs = [];

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    const link = match[1];
    if (link.startsWith("/#") || link === "/" || link.startsWith("/api/")) continue;
    const cleanRoute = link.split("?")[0].split("#")[0];
    const pagePath1 = path.join("app", cleanRoute, "page.tsx");
    const pagePath2 = path.join("app", cleanRoute, "page.ts");
    const pagePath3 = path.join("app", cleanRoute + ".tsx");
    const publicPath = path.join("public", cleanRoute);
    if (!fs.existsSync(pagePath1) && !fs.existsSync(pagePath2) && !fs.existsSync(pagePath3) && !fs.existsSync(publicPath) && !cleanRoute.includes("[") && !cleanRoute.includes("$")) {
      brokenLinks.push({ file, link });
    }
  }

  while ((match = imgRegex.exec(content)) !== null) {
    const src = match[1];
    if (src.startsWith("/api/")) continue;
    const publicPath = path.join("public", src);
    if (!fs.existsSync(publicPath) && !src.includes("${") && !src.includes("http")) {
      missingImgs.push({ file, src });
    }
  }
}

console.log("=== BROKEN LINKS ===");
console.log(JSON.stringify(brokenLinks, null, 2));
console.log("=== MISSING IMAGES/ASSETS ===");
console.log(JSON.stringify(missingImgs, null, 2));
