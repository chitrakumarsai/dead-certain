import type { Page } from "@playwright/test";

/** The landing page's statement for golden scenario G-01. */
export const STATEMENT = "₹1,32,000 of ₹2,10,000 will be paid";

export const seeWhy = (page: Page) =>
	page.getByRole("button", { name: "See why", exact: true });

export const proofTree = (page: Page) =>
	page.getByRole("tree", { name: "Proof" });

/** Opens the landing page and waits for the fonts. */
export async function openLanding(page: Page): Promise<void> {
	await page.goto("./");
	await page.evaluate(() => document.fonts.ready);
	// Each section rises once on entering the view (landing 11.3), so scroll
	// through the page as a reader would, then let the motion settle.
	await page.evaluate(async () => {
		const frame = () =>
			new Promise((done) => requestAnimationFrame(() => setTimeout(done, 50)));
		for (const el of document.querySelectorAll("[data-rise]")) {
			el.scrollIntoView({ block: "center" });
			await frame();
		}
		window.scrollTo(0, 0);
		// Scrolling moves where Tab starts; put it back at the top, as the page does on load.
		document.body.tabIndex = -1;
		document.body.focus({ preventScroll: true });
		document.body.removeAttribute("tabindex");
	});
	await page.waitForFunction(
		() => !document.querySelector("[data-rise]:not([data-risen])"),
	);
	// Motion that ends: not the scroll-driven tilt, and not a looping animation.
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter(
					(a) =>
						a.timeline === document.timeline &&
						a.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY,
				)
				.map((a) => a.finished.catch(() => undefined)),
		),
	);
}

/**
 * Escape from inside the proof tree, as the kit handles it at every width
 * (at 1280 px the side film's heading does not take Escape).
 */
export async function escapeFromTree(page: Page): Promise<void> {
	await proofTree(page).getByRole("treeitem").first().focus();
	await page.keyboard.press("Escape");
}
