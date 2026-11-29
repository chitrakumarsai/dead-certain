// prerender.ts <app dir> <ssr entry module> [html ...]: imports the SSR build's
// render() and splices its string into <div id="root"></div> of each built page
// (seo 9.2). It reads no hash, storage, media query or clock, so two builds of a
// commit give the same bytes (seo 9.6).
// @ts-expect-error TS2591: no type definitions for node:fs
import { readFileSync, writeFileSync } from "node:fs";

const EMPTY_ROOT = '<div id="root"></div>';

/** The page with the markup inside #root; throws when the page has no empty root. */
export function splice(html: string, markup: string): string {
	const at = html.indexOf(EMPTY_ROOT);
	if (at < 0 || html.indexOf(EMPTY_ROOT, at + 1) >= 0)
		throw new Error('expected exactly one empty <div id="root"></div>');
	if (markup === "") throw new Error("render() returned no markup");
	return `${html.slice(0, at)}<div id="root">${markup}</div>${html.slice(at + EMPTY_ROOT.length)}`;
}

type Proc = { argv: string[]; exitCode?: number; cwd(): string };
const proc = (globalThis as unknown as { process?: Proc }).process;
if (proc?.argv[1]?.endsWith("prerender.ts")) {
	const [dir, entry, ...pages] = proc.argv.slice(2);
	if (!dir || !entry)
		throw new Error("usage: prerender.ts <app dir> <ssr entry> [html ...]");
	const base = new URL(`${dir.replace(/\/?$/, "/")}`, `file://${proc.cwd()}/`);
	const { render } = (await import(new URL(entry, base).href)) as {
		render: () => string;
	};
	const markup = render();
	for (const page of pages.length > 0 ? pages : ["dist/index.html"]) {
		const file = new URL(page, base);
		writeFileSync(file, splice(readFileSync(file, "utf8") as string, markup));
		console.log(`prerender: ${dir}/${page}, ${markup.length} characters`);
	}
}
