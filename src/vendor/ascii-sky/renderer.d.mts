type ThemeChoice = "light" | "dark" | "sunset" | "auto";
type Assets = Readonly<Record<"text" | "light" | "dark" | "near" | "far", string>>;

export function mountSky(
	canvas: HTMLCanvasElement,
	options: { theme: ThemeChoice; assets: Assets },
): {
	ready: Promise<void>;
	setTheme(theme: ThemeChoice): void;
	stop(): void;
};
