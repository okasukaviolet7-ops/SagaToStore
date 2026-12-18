import fs from "node:fs";
export const read = (p) =>
  JSON.parse(fs.readFileSync("data/" + p + ".json", "utf8"));
export const config = read("exam-config/2027"),
  practice = read("questions/practice"),
  exam = read("questions/orbit"),
  all = [...practice, ...exam],
  passages = read("passages/text"),
  lessons = read("materials/lessons"),
  index = read("questions/index"),
  ids = read("tryouts/orbit");
export const topics = config.sections.flatMap(([name, count, list], s) =>
  list.map((t) => ({ name: t, s })),
);
