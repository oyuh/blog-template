import SyneMono from "@fontsource/syne-mono/files/syne-mono-latin-400-normal.woff";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

// Social cards in the site's voice: the dark page, a faint ASCII starfield like
// the header sky, a small corner label, and the title anchored low-left like the
// home hero. Syne Mono only; satori can't read the serif's woff2 files.
// Colors are the dark theme's tokens from global.css, converted to hex.
const COLOR = {
	bg: "#1e1f21",
	text: "#ebeff4",
	muted: "#aeb1b5",
	accent: "#3580ac",
	sky: "#296086",
	star: "#dfe6ee",
	square: "#3580ac",
};

const WIDTH = 1200;
const HEIGHT = 630;
const SKY = { cols: 120, rows: 20, size: 16 };

export type OgCard = {
	title: string;
	/** A word in the title to draw in the accent color. */
	accent?: string;
	/** One muted line under the title. */
	meta: string;
	/** Shown after the site name in the corner label, e.g. "posts". */
	section?: string;
	/** Seeds the starfield, so each card gets its own sky that never changes. */
	seed: string;
	/** Extra art in the lower right (the ASCII L on the site card). */
	mark?: string;
};

// Satori takes React-shaped elements. Built directly rather than through an HTML
// parser, so text keeps its spaces exactly (the ASCII art depends on them) and
// needs no escaping.
type Style = Record<string, string | number>;
type Node = string | { type: string; props: { style: Style; children: Node[] } };
const h = (type: string, style: Style, ...children: (Node | false | undefined)[]): Node => ({
	type,
	props: { style, children: children.filter((c): c is Node => Boolean(c)) },
});

// Small seeded PRNG (mulberry32) over a string hash.
function random(seed: string) {
	let x = 1779033703;
	for (let i = 0; i < seed.length; i++) x = Math.imul(x ^ seed.charCodeAt(i), 3432918353);
	let a = x >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Rows of sparse sky glyphs that thin out and fade toward the bottom, with a
// few brighter stars mixed in.
function starfield(seed: string): Node {
	const rand = random(seed);
	const rows: Node[] = [];
	for (let r = 0; r < SKY.rows; r++) {
		const fade = 1 - r / SKY.rows;
		const parts: Node[] = [];
		let run = "";
		for (let c = 0; c < SKY.cols; c++) {
			const n = rand();
			// Keep the sky clear behind the corner label.
			if (r >= 2 && r <= 4 && c < 42) run += " ";
			else if (n < 0.006 * fade) {
				parts.push(run, h("span", { color: COLOR.star }, n < 0.002 ? "*" : "+"));
				run = "";
			} else if (n < 0.1 * fade) run += ".";
			else if (n < 0.14 * fade) run += ":";
			else run += " ";
		}
		parts.push(run);
		rows.push(h("div", { display: "flex", whiteSpace: "pre", opacity: +(0.55 * fade).toFixed(2) }, ...parts));
	}
	return h(
		"div",
		{
			position: "absolute",
			top: 0,
			left: 0,
			display: "flex",
			flexDirection: "column",
			color: COLOR.sky,
			fontSize: SKY.size,
			lineHeight: 1.2,
		},
		...rows,
	);
}

function titleSize(title: string) {
	if (title.length > 60) return 46;
	if (title.length > 38) return 54;
	return 64;
}

function title(card: OgCard): Node {
	const style = {
		display: "flex",
		flexWrap: "wrap",
		whiteSpace: "pre-wrap",
		fontSize: titleSize(card.title),
		lineHeight: 1.15,
		letterSpacing: -1,
	};
	const at = card.accent ? card.title.indexOf(card.accent) : -1;
	if (!card.accent || at < 0) return h("div", style, card.title);
	return h(
		"div",
		style,
		card.title.slice(0, at),
		h("span", { color: COLOR.accent }, card.accent),
		card.title.slice(at + card.accent.length),
	);
}

function markup(card: OgCard): Node {
	return h(
		"div",
		{
			display: "flex",
			flexDirection: "column",
			width: "100%",
			height: "100%",
			position: "relative",
			background: COLOR.bg,
			color: COLOR.text,
			fontFamily: "Syne Mono",
		},
		starfield(card.seed),
		card.mark &&
			h(
				"div",
				{
					position: "absolute",
					right: 88,
					bottom: 80,
					display: "flex",
					flexDirection: "column",
					color: COLOR.accent,
					opacity: 0.32,
					fontSize: 11,
					lineHeight: 1,
				},
				...card.mark.split("\n").map((line) => h("div", { display: "flex", whiteSpace: "pre" }, line || " ")),
			),
		h(
			"div",
			{
				position: "absolute",
				top: 60,
				left: 80,
				display: "flex",
				alignItems: "center",
				fontSize: 22,
				color: COLOR.muted,
			},
			h("div", { display: "flex", width: 16, height: 16, marginRight: 16, background: COLOR.square }),
			"lawsonhart.me",
			card.section && h("span", { opacity: 0.5, margin: "0 12px" }, "/"),
			card.section,
		),
		h(
			"div",
			{
				display: "flex",
				flexDirection: "column",
				marginTop: "auto",
				padding: "0 80px 84px",
				maxWidth: 1040,
			},
			title(card),
			h("div", { display: "flex", marginTop: 24, fontSize: 24, color: COLOR.muted }, card.meta),
		),
	);
}

export async function renderOgPng(card: OgCard): Promise<Response> {
	const svg = await satori(markup(card) as unknown as Parameters<typeof satori>[0], {
		width: WIDTH,
		height: HEIGHT,
		fonts: [{ data: Buffer.from(SyneMono), name: "Syne Mono", style: "normal", weight: 400 }],
	});
	const png = new Uint8Array(new Resvg(svg).render().asPng());
	return new Response(png, {
		headers: {
			"Cache-Control": "public, max-age=31536000, immutable",
			"Content-Type": "image/png",
		},
	});
}
