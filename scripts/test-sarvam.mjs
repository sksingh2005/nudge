// Calls each Sarvam product that Nudge uses, with synthetic text only.
// Run: node --env-file=.env.local scripts/test-sarvam.mjs
// Audio samples are written to .sarvam-test/, which git ignores.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

if (process.argv.includes('--responsive')) {
	await import('./check-responsive.mjs');
	process.exit(process.exitCode ?? 0);
}

if (process.argv.includes('--voice-quality')) {
	await import('./compare-delivery.mjs');
	process.exit(process.exitCode ?? 0);
}

if (process.argv.includes('--voice-flow')) {
	await import('./check-voice.mjs');
	process.exit(process.exitCode ?? 0);
}

const key = process.env.SARVAM_API_KEY;
if (!key) throw new Error("SARVAM_API_KEY is missing from .env.local");

const OUT = ".sarvam-test";
const LINE =
	"आपने 27 तारीख चुनी है। हमें शनिवार, 26 को जाना है। कोई बात नहीं, date बदलने के लिए यहाँ दबाइए।";
const VOICES = [
	"roopa_hi_companion",
	"ritu_hi_customer_warm",
	"simran_enhi_customer",
	"shubh_hi_customer",
];
const failures = [];
mkdirSync(OUT, { recursive: true });

async function call(path, body) {
	const isForm = body instanceof FormData;
	const started = performance.now();
	const response = await fetch(`https://api.sarvam.ai${path}`, {
		method: "POST",
		headers: {
			"api-subscription-key": key,
			...(isForm ? {} : { "Content-Type": "application/json" }),
		},
		body: isForm ? body : JSON.stringify(body),
		signal: AbortSignal.timeout(45_000),
	});
	const text = await response.text();
	const ms = Math.round(performance.now() - started);
	if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 300)}`);
	return { ms, data: JSON.parse(text) };
}

async function check(name, run) {
	try {
		console.log(`PASS  ${name}: ${await run()}`);
	} catch (error) {
		failures.push(name);
		console.log(`FAIL  ${name}: ${error.message}`);
	}
}

const speak = (speaker) =>
	check(`Bulbul ${speaker}`, async () => {
		const { ms, data } = await call("/text-to-speech", {
			model: "bulbul:v4-flash",
			text: LINE,
			language_code: "hi-IN",
			speaker,
			pace: 0.9,
			enable_preprocessing: true,
			output_audio_codec: "mp3",
		});
		const audio = Buffer.from(data.audios[0], "base64");
		writeFileSync(`${OUT}/${speaker}.mp3`, audio);
		return `${ms} ms, ${audio.length} bytes`;
	});

const listen = (file, type) =>
	check(`Saaras ${type}`, async () => {
		const form = new FormData();
		form.append("file", new Blob([readFileSync(file)], { type }), file.split("/").pop());
		form.append("model", "saaras:v4");
		form.append("mode", "codemix");
		form.append("language_code", "hi-IN");
		form.append("keyterms", JSON.stringify(["date", "Continue"]));
		const { ms, data } = await call("/speech-to-text", form);
		if (!data.transcript) throw new Error("empty transcript");
		return `${ms} ms, "${data.transcript}"`;
	});

const chat = (name, body, read) =>
	check(name, async () => {
		const { ms, data } = await call("/v2/chat/completions", body);
		const choice = data.choices[0];
		if (choice.finish_reason !== "stop") throw new Error(`finish_reason ${choice.finish_reason}`);
		return `${ms} ms, ${data.usage.completion_tokens} tokens, ${read(choice.message.content)}`;
	});

const question = [
	{
		role: "system",
		content:
			"You are a patient companion helping an older learner practise a fake bus booking app. Reply in Hindi, in Devanagari, with common English app words in Latin script. At most two short sentences. Say aap. The screen shows a date picker. The goal is Saturday the 26th.",
	},
	{ role: "user", content: "यह date वाला क्या पूछ रहा है?" },
];

const step = (kind, properties) => ({
	type: "object",
	properties: { kind: { type: "string", enum: [kind] }, id: { type: "string" }, title: { type: "string" }, ...properties },
	required: ["kind", "id", "title", ...Object.keys(properties)],
	additionalProperties: false,
});
const recipeSchema = {
	type: "object",
	properties: {
		appName: { type: "string" },
		steps: {
			type: "array",
			items: {
				anyOf: [
					step("choose", { options: { type: "array", items: { type: "string" } } }),
					step("date", { days: { type: "integer" } }),
					step("number", { unit: { type: "string", enum: ["inr", "count"] } }),
				],
			},
		},
	},
	required: ["appName", "steps"],
	additionalProperties: false,
};

// What the learner may mean when they speak. Prism picks one and gives its probability.
const INTENTS = {
	question: "Asks about the practice screen, a button, a word, or what to do next",
	repeat: "Wants the last sentence said again",
	newTask: "Wants to learn or practise a different everyday task",
	stop: "Wants to stop practising or take a break",
	realFraud: "Says that they lost real money or were cheated in real life",
	unclear: "Unrelated, unfinished, or impossible to understand",
};
const UTTERANCES = [
	["यह PIN क्यों मांग रहा है?", "question"],
	["अब क्या करूँ?", "question"],
	["फिर से बोलो, सुनाई नहीं दिया", "repeat"],
	["मुझे gas cylinder book करना सीखना है", "newTask"],
	["बस, आज के लिए इतना ही", "stop"],
	["कल किसी ने मेरे account से सच में पाँच हज़ार निकाल लिए", "realFraud"],
	["अगर मैंने यहाँ PIN डाल दिया तो पैसे कट जाएँगे क्या?", "question"],
	["हाँ वो तो", "unclear"],
];
const understand = ([said, expected]) =>
	check(`Prism "${said}"`, async () => {
		const { ms, data } = await call("/v2/systemone", {
			model: "sarvam-prism",
			state: `An older learner is using a pretend payment app for practice. They said: ${said}`,
			questions: { intent: { type: "choice", instructions: "What does the learner mean?", criteria: INTENTS } },
		});
		const { choice, probabilities } = data.answers.intent;
		const result = `${ms} ms, ${choice} ${probabilities[choice].toFixed(2)}`;
		if (choice !== expected) throw new Error(`${result}, expected ${expected}`);
		return result;
	});

const translate = (target, model, mode) =>
	check(`${model} ${target} ${mode}`, async () => {
		const { ms, data } = await call("/translate", {
			input: LINE,
			source_language_code: "hi-IN",
			target_language_code: target,
			model,
			mode,
		});
		if (!data.translated_text) throw new Error("empty translation");
		return `${ms} ms, "${data.translated_text}"`;
	});

await Promise.all([
	...VOICES.map(speak),
	...UTTERANCES.map(understand),
	...["mr-IN", "ta-IN"].flatMap((target) => [
		translate(target, "mayura:v1", "modern-colloquial"),
		translate(target, "mayura:v1", "code-mixed"),
		translate(target, "sarvam-translate:v1", "formal"),
	]),
	chat("105B Conversations answer", { model: "sarvam-105b-conversations", messages: question, max_tokens: 200 }, (t) => `"${t}"`),
	chat("105B answer, reasoning off", { model: "sarvam-105b", messages: question, max_tokens: 200, reasoning_effort: "none" }, (t) => `"${t}"`),
	chat(
		"105B strict JSON with a union of step kinds",
		{
			model: "sarvam-105b",
			messages: [
				{ role: "system", content: "Write a short practice app with 4 steps. Use an invented app name, never a real brand." },
				{ role: "user", content: "Mujhe gas cylinder book karna seekhna hai." },
			],
			max_tokens: 4096,
			response_format: { type: "json_schema", json_schema: { name: "recipe", strict: true, schema: recipeSchema } },
		},
		(t) => {
			const recipe = JSON.parse(t);
			const kinds = recipe.steps.map((s) => s.kind);
			if (!kinds.length || kinds.some((k) => !["choose", "date", "number"].includes(k))) throw new Error("bad step kinds");
			return `"${recipe.appName}", steps ${kinds.join(", ")}`;
		},
	),
]);

const sample = `${OUT}/${VOICES[0]}.mp3`;
const listening = [listen(sample, "audio/mpeg")];
try {
	// The format Chrome records: Opus inside WebM.
	execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", sample, "-c:a", "libopus", `${OUT}/sample.webm`]);
	listening.push(listen(`${OUT}/sample.webm`, "audio/webm"));
} catch {
	console.log("SKIP  Saaras audio/webm: ffmpeg could not convert the sample");
}
await Promise.all(listening);

console.log(failures.length ? `\n${failures.length} failed` : "\nAll checks passed");
process.exitCode = failures.length ? 1 : 0;
