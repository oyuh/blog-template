import type { SiteConfig } from "@/types";
import type { AstroExpressiveCodeOptions } from "astro-expressive-code";

export const siteConfig: SiteConfig = {
	// Used as both a meta property (src/components/BaseHead.astro L:31 + L:49) & the generated satori png (src/pages/og-image/[slug].png.ts)
	author: "Lawson Hart",
	// Date.prototype.toLocaleDateString() parameters, found in src/utils/date.ts.
	date: {
		locale: "en-US",
		options: {
			day: "numeric",
			month: "short",
			year: "numeric",
		},
	},
	// Used as the default description meta property and webmanifest description
	description: "Lawson Hart's Personal Website",
	// HTML lang property, found in src/layouts/Base.astro L:18 & astro.config.ts L:48
	lang: "en-US",
	// Meta property, found in src/components/BaseHead.astro L:42
	ogLocale: "en_US",
	// Used to construct the meta title property found in src/components/BaseHead.astro L:11, and webmanifest name found in astro.config.ts L:42
	title: "Lawson Hart",
	// ! Please remember to replace the following site property with your own domain, used in astro.config.ts
	url: "https://lawsonhart.me/",
};

// Code themes built from the site palette: favicon-blue keywords, home-warm
// strings, gray comments, everything else in near-text neutrals. Every token
// clears 4.5:1 against its block background.
const codeTheme = (
	type: "dark" | "light",
	c: Record<"bg" | "fg" | "comment" | "keyword" | "string" | "number" | "fn" | "type" | "punct" | "prop", string>,
) => ({
	name: `lawson-${type}`,
	type,
	colors: {
		"editor.background": c.bg,
		"editor.foreground": c.fg,
		"editorGroupHeader.tabsBackground": c.bg,
		"tab.activeBackground": c.bg,
		"tab.activeForeground": c.fg,
		"tab.activeBorderTop": "#3580ac",
		"titleBar.border": "#00000000",
	},
	tokenColors: [
		{ settings: { foreground: c.fg } },
		{ scope: ["comment", "punctuation.definition.comment"], settings: { foreground: c.comment, fontStyle: "italic" } },
		{
			scope: ["keyword", "storage", "storage.type", "keyword.operator.new", "keyword.operator.expression", "entity.name.tag", "markup.heading"],
			settings: { foreground: c.keyword },
		},
		{
			scope: ["string", "string.template", "punctuation.definition.string", "constant.character.escape", "string.regexp", "markup.inline.raw"],
			settings: { foreground: c.string },
		},
		{ scope: ["constant", "constant.numeric", "constant.language", "support.constant", "variable.other.constant"], settings: { foreground: c.number } },
		{ scope: ["entity.name.function", "support.function", "meta.function-call"], settings: { foreground: c.fn } },
		{
			scope: ["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class", "entity.other.attribute-name"],
			settings: { foreground: c.type },
		},
		{ scope: ["variable.other.property", "support.type.property-name", "meta.object-literal.key"], settings: { foreground: c.prop } },
		{ scope: ["punctuation", "keyword.operator", "meta.brace"], settings: { foreground: c.punct } },
		{ scope: ["markup.bold"], settings: { fontStyle: "bold" } },
		{ scope: ["markup.italic"], settings: { fontStyle: "italic" } },
	],
});

// https://expressive-code.com/reference/configuration/
export const expressiveCodeOptions: AstroExpressiveCodeOptions = {
	styleOverrides: {
		borderRadius: "4px",
		codeFontFamily: "var(--font-mono)",
		codeFontSize: "0.875rem",
		codeLineHeight: "1.7142857rem",
		codePaddingInline: "1rem",
		frames: {
			frameBoxShadowCssValue: "none",
		},
		uiLineHeight: "inherit",
	},
	themeCssSelector(theme, { styleVariants }) {
		// If one dark and one light theme are available
		// generate theme CSS selectors compatible with cactus-theme dark mode switch
		if (styleVariants.length >= 2) {
			const baseTheme = styleVariants[0]?.theme;
			const altTheme = styleVariants.find((v) => v.theme.type !== baseTheme?.type)?.theme;
			if (theme === baseTheme || theme === altTheme) return `[data-theme='${theme.type}']`;
		}
		// return default selector
		return `[data-theme="${theme.name}"]`;
	},
	// One dark, one light theme; the first is the default.
	themes: [
		codeTheme("dark", {
			bg: "#242528",
			fg: "#d4d9de",
			comment: "#8a9099",
			keyword: "#5fa3d0",
			string: "#e4b681",
			number: "#9cc7e3",
			fn: "#f1f4f7",
			type: "#8bb7d4",
			punct: "#979ea7",
			prop: "#c3ccd5",
		}),
		codeTheme("light", {
			bg: "#f2f3f4",
			fg: "#24292f",
			comment: "#636a73",
			keyword: "#2a6a94",
			string: "#854619",
			number: "#1f4f6e",
			fn: "#0f141a",
			type: "#3b6d8f",
			punct: "#575f69",
			prop: "#3b4450",
		}),
	],
	useThemedScrollbars: true,
};
