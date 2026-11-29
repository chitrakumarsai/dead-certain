import { CLAIM_CHECK_URL, PRE_FLIGHT_URL } from "../playwright.config";
import { expect, test } from "./kit-fixtures";

// seo 9.2 to 9.5, 11 and 13: the build renders each start route into #root, so
// it reads with scripts off, and the browser takes it over without a warning
// (the console gate fails a test on any hydration message).
const PAGES = [
	{ name: "landing", url: "./", h1: "LLMs guess. The dead are certain." },
	{
		name: "claim-check",
		url: CLAIM_CHECK_URL,
		h1: "Check a hospital claim before you file it",
	},
	{
		name: "pre-flight",
		url: PRE_FLIGHT_URL,
		h1: "Check a repository before you submit it",
	},
] as const;

test.describe("with JavaScript disabled", () => {
	test.use({ javaScriptEnabled: false });
	for (const p of PAGES)
		test(`the ${p.name} start page shows its content`, async ({
			page,
		}, info) => {
			await page.goto(p.url);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
			await expect(page.getByRole("contentinfo")).toBeVisible();
			await page.screenshot({
				path: info.outputPath(`${p.name}-no-js.png`),
				fullPage: true,
			});
		});
});

test("the Claim Check start page hydrates and starts the check", async ({
	page,
}) => {
	await page.goto(CLAIM_CHECK_URL);
	await page.getByRole("button", { name: "Start the check" }).click();
	await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
		PAGES[1].h1,
	);
});

test("the Pre-Flight start page hydrates and opens a sample", async ({
	page,
}) => {
	await page.goto(PRE_FLIGHT_URL);
	await page
		.getByRole("button", { name: /dc-sample-/ })
		.first()
		.click();
	await expect(page).toHaveURL(/#\/report\?sample=/);
});

test("a hash route is rendered afresh, not hydrated over the start page", async ({
	page,
}) => {
	await page.goto(`${CLAIM_CHECK_URL}#/rulebook`);
	await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
		PAGES[1].h1,
	);
	await expect(page.locator("#rulebook-heading")).toBeVisible();
});

test("a Pre-Flight report link is rendered afresh, not hydrated over the start page", async ({
	page,
}) => {
	await page.goto(`${PRE_FLIGHT_URL}#/report?sample=dc-sample-not-ready`);
	await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
		PAGES[2].h1,
	);
	await expect(page.getByRole("heading", { level: 1 })).toContainText(
		"dc-sample-not-ready",
	);
});
