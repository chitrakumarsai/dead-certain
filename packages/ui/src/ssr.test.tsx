// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
	AppShell,
	Button,
	ClauseQuote,
	Disclosure,
	FeatureCard,
	Illustration,
	Kbd,
	Pill,
	Sheet,
	ThemeToggle,
	VerdictHeadline,
} from "./index";

// Requirement 40.1: every kit component a start route uses renders on the
// server, with no DOM, and requirement 40.4: the toggle's markup has no theme in it.
const CLAUSE = {
	id: "4.2",
	title: "Room rent limit",
	text: "The limit is 1%.",
};
const SPECIMENS = {
	AppShell: (
		<AppShell
			appName="Pre-Flight"
			nav={[{ label: "Claim Check", href: "/claim-check/" }]}
			commands={[{ id: "a", label: "A", group: "Pages", href: "#a" }]}
		>
			<p>content</p>
		</AppShell>
	),
	Button: <Button>Go</Button>,
	ClauseQuote: <ClauseQuote clause={CLAUSE} />,
	Disclosure: <Disclosure title="Answers">body</Disclosure>,
	FeatureCard: <FeatureCard title="Claim Check">does</FeatureCard>,
	Illustration: <Illustration name="rulebook" />,
	Kbd: <Kbd>K</Kbd>,
	Pill: <Pill>new</Pill>,
	Sheet: <Sheet>paper</Sheet>,
	ThemeToggle: <ThemeToggle />,
	// It announces itself, so it needs the shell's live region above it.
	VerdictHeadline: (
		<AppShell appName="" nav={[]}>
			<VerdictHeadline state="paid" statement="Paid in full" />
		</AppShell>
	),
};

describe("the kit renders on the server", () => {
	it("runs with no DOM", () => {
		expect(typeof document).toBe("undefined");
	});

	for (const [name, element] of Object.entries(SPECIMENS))
		it(`${name} renders to a string`, () => {
			expect(renderToString(element).length).toBeGreaterThan(0);
		});

	it("ThemeToggle renders both variants, each named, with no theme read", () => {
		const html = renderToString(<ThemeToggle />);
		expect(html).toContain('data-theme-variant="dark"');
		expect(html).toContain('data-theme-variant="light"');
		expect(html).toContain(" theme. Switch to light theme");
		expect(html).toContain(" theme. Switch to dark theme");
		expect(html).not.toContain("aria-label");
	});
});
