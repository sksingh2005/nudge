// Records the companion's lines with Bulbul, straight from the words in src/recipe/.
// It skips a line whose words and voice have not changed, so that a rerun costs nothing.
// Run: pnpm make-audio
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname } from "node:path";

// Lets Node follow the app's "@/" imports.
registerHooks({
	resolve: (name, context, next) =>
		next(name.startsWith("@/") ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href : name, context),
});
const { recipes } = await import("../src/recipe/index.ts");
const { recordingsFor, voices } = await import("../src/audio/spoken.ts");

const key = process.env.SARVAM_API_KEY;
if (!key) throw new Error("SARVAM_API_KEY is missing from .env.local");

const FOLDER = "assets/audio";
const LIST = `${FOLDER}/recordings.json`;

async function record({ text, speaker, language }) {
	const response = await fetch("https://api.sarvam.ai/text-to-speech", {
		method: "POST",
		headers: { "api-subscription-key": key, "Content-Type": "application/json" },
		body: JSON.stringify({
			model: "bulbul:v4-flash",
			text,
			language_code: voices[language].code,
			speaker,
			pace: 0.9,
			enable_preprocessing: true,
			output_audio_codec: "mp3",
		}),
		signal: AbortSignal.timeout(45_000),
	});
	if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
	return Buffer.from((await response.json()).audios[0], "base64");
}

const read = () => {
	try {
		return JSON.parse(readFileSync(LIST, "utf8"));
	} catch (error) {
		if (error.code === "ENOENT") return {};
		throw error;
	}
};

const before = read();
const after = {};
const failures = [];
let characters = 0;

await Promise.all(
	Object.values(recipes)
		.flatMap(recordingsFor)
		.map(async (recording) => {
			const { clip, language, speaker, text } = recording;
			const name = `${clip}.${language}`;
			const same = before[name]?.text === text && before[name]?.speaker === speaker;
			try {
				if (!same) {
					const audio = await record(recording);
					mkdirSync(dirname(`${FOLDER}/${name}`), { recursive: true });
					writeFileSync(`${FOLDER}/${name}.mp3`, audio);
					characters += text.length;
				}
				after[name] = { speaker, text };
			} catch (error) {
				// Keep the old entry, so that the next run tries this line again.
				if (before[name]) after[name] = before[name];
				failures.push(`${name}: ${error.message}`);
			}
		}),
);

for (const name of Object.keys(before)) {
	if (!(name in after)) rmSync(`${FOLDER}/${name}.mp3`, { force: true });
}

const names = Object.keys(after).sort();
writeFileSync(LIST, `${JSON.stringify(Object.fromEntries(names.map((name) => [name, after[name]])), null, 2)}\n`);
writeFileSync(
	"src/audio/clips.ts",
	`// Made by scripts/make-audio.mjs. Do not edit.
export const clips: Record<string, number | undefined> = {
${names.map((name) => `  '${name}': require('@/assets/audio/${name}.mp3'),`).join("\n")}
};
`,
);

console.log(`${names.length} recordings. ${characters} characters sent to Bulbul.`);
if (failures.length) {
	console.error(failures.join("\n"));
	process.exitCode = 1;
}
