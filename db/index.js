import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const RESOURCES = {
    // pronouns: "./pronouns.json",          // если переименуешь personalPronouns -> pronouns.json
    nouns: "./nouns.json",
    pronouns: "./personalPronouns.json",
    adjectives: "./adjectives.json",
    pronounAdj: "./pronounAdj.json",
    verbs: "./verbs.json",
};

async function readJson(relPath) {
    const abs = path.join(__dirname, relPath);
    const txt = await readFile(abs, "utf-8");
    return JSON.parse(txt);
}

async function main() {
    const db = {};

    for (const [resourceName, fileRelPath] of Object.entries(RESOURCES)) {
        db[resourceName] = await readJson(fileRelPath);
    }

    // db.json в корень проекта
    const outPath = path.join(__dirname, "..", "db.json");
    await writeFile(outPath, JSON.stringify(db, null, 2), "utf-8");

    console.log("db.json generated:", outPath);
    console.log("Resources:", Object.keys(db).map((k) => `/${k}`).join(", "));
}

main().catch((e) => {
    console.error("EROOR: Failed to build db.json:", e);
    process.exit(1);
});
