import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./kit-fixtures";
import { openPreflight, summary } from "./preflight-helpers";

// pre-flight task 22, requirements 14.1 to 14.4: the theme toggle, the
// command menu's items and the copy confirmations in the Toast.
const SAMPLE = "#/report?sample=dc-sample-not-ready";

const input = (page: Page) => page.getByRole("combobox", { name: "Go to" });
const options = (page: Page) =>
	page.getByRole("listbox", { name: "Results" }).getByRole("option");
const trigger = (page: Page) => page.locator("header [data-command-trigger]");
const toast = (page: Page) => page.locator("[data-toast]");

// Below 768 px the trigger sits in the Menu panel, and Ctrl+K works only
// while that panel is open (ui-kit 38.12), so open it first.
async function openPanel(page: Page): Promise<void> {
	if ((page.viewportSize()?.width ?? 0) >= 768) return;
	const menu = page.getByRole("button", { name: "Menu" });
	if ((await menu.getAttribute("aria-expanded")) !== "true") await menu.click();
}

async function run(page: Page, query: string): Promise<void> {
	await openPanel(page);
	await page.keyboard.press("Control+k");
	await expect(input(page)).toBeFocused();
	await input(page).fill(query);
	await expect(options(page)).toHaveCount(1);
	await page.keyboard.press("Enter");
	await expect(input(page)).toBeHidden();
}

async function openReport(page: Page): Promise<void> {
	await openPreflight(page, SAMPLE);
	await expect(summary(page)).toBeVisible();
}

test("the theme toggle switches the app and survives a reload, in dc-theme only (14.1, 14.2)", async ({
	page,
}) => {
	await openReport(page);
	const html = page.locator("html");
	const before = await page.evaluate(() =>
		matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark",
	);
	const after = before === "dark" ? "light" : "dark";
	await page
		.getByRole("banner")
		.getByRole("button", { name: /theme\. Switch to/ })
		.click();
	await expect(html).toHaveAttribute("data-theme", after);
	await page.reload();
	await expect(html).toHaveAttribute("data-theme", after);
	expect(
		await page.evaluate(() => ({
			local: Object.keys(localStorage),
			session: Object.keys(sessionStorage),
		})),
	).toEqual({ local: ["dc-theme"], session: [] });
});

test("Ctrl+K and Cmd+K open the menu; Escape closes it and focus returns (14.3)", async ({
	page,
}) => {
	await openReport(page);
	for (const chord of ["Control+k", "Meta+k"]) {
		await openPanel(page);
		await page.keyboard.press(chord);
		await expect(input(page), chord).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(input(page), chord).toBeHidden();
		await expect(trigger(page), chord).toBeFocused();
	}
});

test("on a report the menu offers another audit, export, copy link, each group and the samples (14.3)", async ({
	page,
}) => {
	await openReport(page);
	await openPanel(page);
	await page.keyboard.press("Control+k");
	const groups = await page.locator("[data-report-group] h2").allTextContents();
	await expect(options(page)).toHaveCount(3 + groups.length + 3);
	const labels = await options(page).allTextContents();
	for (const label of [
		"Audit another repository",
		"Copy report as Markdown",
		"Copy link to this report",
		"Audit chitrakumarsai/dead-certain",
		...groups.map((g) => `Go to ${g}`),
	])
		expect(
			labels.some((l) => l.includes(label)),
			label,
		).toBe(true);
});

test("export and copy link confirm in the Toast; Dismiss returns focus to the copy button (14.4)", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await openReport(page);
	await run(page, "export");
	await expect(toast(page)).toContainText("Report copied");
	await expect(page.locator("[aria-live]").first()).toHaveText("Report copied");
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
		"dc-sample-not-ready",
	);

	await run(page, "copy link");
	await expect(toast(page)).toContainText("Link copied");
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		page.url(),
	);

	await toast(page).getByRole("button", { name: "Dismiss" }).click();
	await expect(toast(page)).toHaveCount(0);
	await expect(
		page.getByRole("button", { name: "Copy report as Markdown" }),
	).toBeFocused();
});

test("a group item focuses its heading, a sample item audits it, and another audit goes to the start (14.3)", async ({
	page,
}) => {
	await openReport(page);
	const first = page.locator("[data-report-group] h2").first();
	await run(page, `Go to ${await first.textContent()}`);
	await expect(first).toBeFocused();

	await run(page, "dc-sample-warnings");
	await expect(page).toHaveURL(/sample=dc-sample-warnings/);
	await expect(summary(page)).toContainText("dc-sample-warnings");

	await run(page, "another");
	await expect(
		page.getByRole("button", { name: "Run the checks" }),
	).toBeVisible();
});

// From the review of PR #56: a refused clipboard says where the link is, with no success icon.
test("a refused clipboard says to copy the link from the address bar, with no success icon (14.4)", async ({
	page,
}) => {
	await page.addInitScript(() => {
		navigator.clipboard.writeText = () =>
			Promise.reject(new DOMException("denied", "NotAllowedError"));
	});
	await openReport(page);
	await run(page, "copy link");
	await expect(toast(page)).toContainText("Copy the link from the address bar");
	// The success icon is the toast's own svg; Dismiss draws its own inside the button.
	await expect(toast(page).locator(":scope > svg")).toHaveCount(0);
});

test("a new run clears the toast (14.4)", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await openReport(page);
	await run(page, "copy link");
	await expect(toast(page)).toContainText("Link copied");
	await run(page, "dc-sample-warnings");
	await expect(page).toHaveURL(/sample=dc-sample-warnings/);
	await expect(summary(page)).toBeVisible();
	await expect(toast(page)).toHaveCount(0);
});

// From the review of PR #56: on a phone the toast must not hide what it reports on.
for (const width of [390, 320])
	test(`at ${width} px the Report copied toast covers neither the copy button nor the last line, and nothing scrolls sideways (14.4)`, async ({
		page,
		context,
	}, info) => {
		test.skip(info.project.name !== "1280", "sets its own viewport");
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.setViewportSize({ width, height: 800 });
		await openReport(page);
		const copy = page.getByRole("button", { name: "Copy report as Markdown" });
		await copy.click();
		await expect(toast(page)).toContainText("Report copied");
		const overlaps = async (other: Locator) => {
			const [a, b] = [
				await toast(page).boundingBox(),
				await other.boundingBox(),
			];
			if (a === null || b === null) throw new Error("not rendered");
			return (
				a.x < b.x + b.width &&
				b.x < a.x + a.width &&
				a.y < b.y + b.height &&
				b.y < a.y + a.height
			);
		};
		expect(await overlaps(copy), "copy button").toBe(false);
		const last = page.getByRole("contentinfo");
		await last.scrollIntoViewIfNeeded();
		expect(await overlaps(last), "last line").toBe(false);
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
	});
