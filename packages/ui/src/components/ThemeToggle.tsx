import { Moon, Sun } from "../icons";
import {
	applyTheme,
	currentTheme,
	storeTheme,
	type Theme,
} from "../theme/storage";

const OTHER: Record<Theme, Theme> = { dark: "light", light: "dark" };

const VARIANTS = [
	{
		theme: "dark",
		word: "Dark",
		Icon: Moon,
		show: "[visibility:var(--show-dark)]",
	},
	{
		theme: "light",
		word: "Light",
		Icon: Sun,
		show: "[visibility:var(--show-light)]",
	},
] as const;

/** Reads the theme from <html> on press, so any number of toggles agree (40.3). */
function toggle(): void {
	const next = OTHER[currentTheme()];
	applyTheme(next);
	storeTheme(next);
}

/**
 * Shows the theme on screen with an icon and a word, and switches to the
 * other one. Both variants share one grid cell, so the button keeps the wider
 * word's width, and tokens choose the visible one (40.2), so the markup is the
 * same on the server and in either theme (40.4). Each name starts with the
 * visible word (WCAG 2.5.3) and says the theme it will set.
 */
export function ThemeToggle() {
	return (
		<button
			type="button"
			onClick={toggle}
			className="inline-grid min-h-touch min-w-touch items-center justify-center rounded-control px-3 text-sys-small text-text transition-colors duration-(--dur-hover) ease-kit hover:bg-surface-3 active:bg-surface-2"
		>
			{VARIANTS.map(({ theme, word, Icon, show }) => (
				<span
					key={theme}
					data-theme-variant={theme}
					className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 ${show}`}
				>
					<Icon />
					<span className="max-md:sr-only">{word}</span>
					<span className="sr-only">{` theme. Switch to ${OTHER[theme]} theme`}</span>
				</span>
			))}
		</button>
	);
}
