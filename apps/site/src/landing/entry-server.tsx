import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { Landing } from "./Landing";

/** The landing page's start markup, spliced into #root by scripts/prerender.ts (seo 9.2). */
export function render(): string {
	return renderToString(
		<StrictMode>
			<Landing />
		</StrictMode>,
	);
}
