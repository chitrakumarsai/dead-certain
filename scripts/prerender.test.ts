import { expect, test } from "vitest";
import { splice } from "./prerender.ts";

test("splice puts the markup inside the one empty #root", () => {
	expect(splice('<body><div id="root"></div></body>', "<main>x</main>")).toBe(
		'<body><div id="root"><main>x</main></div></body>',
	);
});

test("splice refuses a page with no empty root, two of them, or no markup", () => {
	expect(() => splice("<body></body>", "<p>x</p>")).toThrow(/exactly one/);
	expect(() =>
		splice('<div id="root"></div><div id="root"></div>', "<p>x</p>"),
	).toThrow(/exactly one/);
	expect(() => splice('<div id="root"></div>', "")).toThrow(/no markup/);
});
