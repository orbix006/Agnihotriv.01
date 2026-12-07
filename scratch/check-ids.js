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
    } else if (/\.(tsx|jsx)$/.test(file)) {
      results.push(full);
    }
  }
  return results;
}

const homepageComponents = [
  "components/layout/Navbar.tsx",
  "components/sections/Hero.tsx",
  "components/sections/About.tsx",
  "components/sections/PerformancePortfolio.tsx",
  "components/sections/EventBookings.tsx",
  "components/sections/MyJourney.tsx",
  "components/sections/MusicalJourney.tsx",
  "components/sections/Contact.tsx",
  "components/layout/Footer.tsx",
  "components/ui/EntryEnquiryModal.tsx"
];

const ids = new Map();
const duplicates = [];

for (const file of homepageComponents) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, "utf8");
  const regex = /id=["']([a-zA-Z0-9_-]+)["']/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const id = match[1];
    if (id === "__next") continue;
    if (ids.has(id)) {
      duplicates.push({ id, file1: ids.get(id), file2: file });
    } else {
      ids.set(id, file);
    }
  }
}

console.log("=== HOMEPAGE SECTION / ELEMENT IDS ===");
for (let [id, file] of ids.entries()) {
  console.log(`id: "${id}" in ${file}`);
}
console.log("=== DUPLICATE IDS ===");
console.log(duplicates);
