import L_MARK from "@/assets/l-mark.txt?raw";
import { renderOgPng } from "@/utils/ogImage";

// The site-wide social card (BaseHead's default og:image), drawn with the same
// template as the post cards so the two always match.
export const prerender = true;

export function GET() {
	return renderOgPng({
		title: "Howdy, I'm Lawson.",
		accent: "Lawson",
		meta: "full-stack developer and software (agentic*) engineer",
		seed: "lawsonhart.me",
		mark: L_MARK.trimEnd(),
	});
}
