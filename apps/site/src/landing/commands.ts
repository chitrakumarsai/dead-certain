import {
	applyTheme,
	type CommandItem,
	currentTheme,
	storeTheme,
} from "@dead-certain/ui";
import { links, REPO_URL } from "./config";

/** Switches to the other theme and keeps the choice, as the toggle does. */
function switchTheme(): void {
	const next = currentTheme() === "dark" ? "light" : "dark";
	applyTheme(next);
	storeTheme(next);
}

/** The landing page's command menu (requirement 11.7): sections, apps, rulebook, repository, theme. */
export const LANDING_COMMANDS: readonly CommandItem[] = [
	{
		id: "how",
		label: "How it works",
		group: "Sections",
		href: "#steps-heading",
	},
	{
		id: "apps",
		label: "Two apps on the same engine",
		group: "Sections",
		href: "#apps-heading",
	},
	{
		id: "scaffold",
		label: "Add a third app",
		group: "Sections",
		href: "#scaffold-heading",
	},
	{
		id: "claim-check",
		label: "Claim Check",
		group: "Apps",
		href: links.claimCheck,
		keywords: "hospital claim policy",
	},
	{
		id: "pre-flight",
		label: "Pre-Flight",
		group: "Apps",
		href: links.preFlight,
		keywords: "audit repository github",
	},
	{
		id: "rulebook",
		label: "Claim Check rulebook",
		group: "Pages",
		href: `${links.claimCheck}#/rulebook`,
		keywords: "policy clauses",
	},
	{ id: "kit", label: "Component kit", group: "Pages", href: links.kit },
	{
		id: "repo",
		label: "Source on GitHub",
		group: "Pages",
		href: REPO_URL,
		keywords: "repository code",
	},
	{
		id: "theme",
		label: "Switch theme",
		group: "Settings",
		onSelect: switchTheme,
		keywords: "dark light",
	},
];
