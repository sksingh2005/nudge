// Writes the Android clip list. Hindi ships in the APK. Other languages come from the website and stay on the phone.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SITE = "https://nudge-helper.vercel.app/assets/assets/audio/";

export function writeAndroidClips() {
	const names = [...readFileSync("src/audio/clips.ts", "utf8").matchAll(/^ {2}'(.+?)': require/gm)].map((each) => each[1]);
	// The website names each file by the MD5 of its contents, so these addresses change only with the recording.
	const line = (name) => {
		if (name.endsWith(".hi")) return `  '${name}': require('@/assets/audio/${name}.mp3'),`;
		const hash = createHash("md5").update(readFileSync(`assets/audio/${name}.mp3`)).digest("hex");
		return `  '${name}': site + '${name}.${hash}.mp3',`;
	};
	writeFileSync(
		"src/audio/clips.android.ts",
		`// Made by scripts/android-clips.mjs. Do not edit.
const site = '${SITE}';
export const clips: Record<string, number | string | undefined> = {
${names.map(line).join("\n")}
};
`,
	);
	return names.length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`${writeAndroidClips()} Android clips.`);
