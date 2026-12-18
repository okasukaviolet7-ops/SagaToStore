import fs from "node:fs";
const fields = ["id", "subject", "topic", "difficulty", "competency", "format"];
const data = JSON.parse(
  fs.readFileSync("data/questions/practice.json", "utf8"),
);
const index = data.map((q) => Object.fromEntries(fields.map((k) => [k, q[k]])));
fs.writeFileSync("data/questions/index.json", JSON.stringify(index, null, 2));
