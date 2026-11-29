import { describe, expect, it, vi } from "vitest";
import { commandsFor, slug } from "./commands";

const none = { exportMarkdown: vi.fn(), copyLink: vi.fn(), goToGroup: vi.fn() };

describe("commandsFor", () => {
	it("offers another audit and the three samples before a report", () => {
		const labels = commandsFor({ groups: null, ...none }).map((i) => i.label);
		expect(labels).toEqual([
			"Audit another repository",
			"Audit chitrakumarsai/dead-certain",
			"Audit chitrakumarsai/dc-sample-not-ready",
			"Audit chitrakumarsai/dc-sample-warnings",
		]);
	});

	it("on a report adds export, copy link and one jump per group", () => {
		const goToGroup = vi.fn();
		const items = commandsFor({
			groups: ["Repository", "Kiro usage"],
			...none,
			goToGroup,
		});
		expect(items.map((i) => i.id)).toEqual([
			"another",
			"export",
			"copy-link",
			"group:repository",
			"group:kiro-usage",
			"sample:dead-certain",
			"sample:dc-sample-not-ready",
			"sample:dc-sample-warnings",
		]);
		items.find((i) => i.id === "group:kiro-usage")?.onSelect?.();
		expect(goToGroup).toHaveBeenCalledWith("group-kiro-usage");
	});

	it("slugs a title into an id without spaces", () => {
		expect(slug("Kiro usage")).toBe("kiro-usage");
	});
});
