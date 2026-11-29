import { renderToString } from "react-dom/server";
import { Root } from "./Root";

/** The start route's markup, spliced into #root by scripts/prerender.ts (seo 9.2). */
export function render(): string {
	return renderToString(<Root />);
}
