// What Pre-Flight's command menu offers (requirement 14.3). Pure.
import type { CommandItem } from "@dead-certain/ui";
import { MAX_COMMANDS } from "@dead-certain/ui";
import { SAMPLES } from "./run/samples";

/** An id-safe form of a group title: "Kiro usage" gives "kiro-usage". */
export const slug = (title: string) =>
	title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function commandsFor({
	groups,
	exportMarkdown,
	copyLink,
	goToGroup,
}: {
	/** The report's check groups, or null when no report is shown. */
	groups: readonly string[] | null;
	exportMarkdown: () => void;
	copyLink: () => void;
	goToGroup: (id: string) => void;
}): CommandItem[] {
	const items: CommandItem[] = [
		{
			id: "another",
			label: "Audit another repository",
			group: "Actions",
			keywords: "start new check",
			href: "#/",
		},
	];
	if (groups !== null) {
		items.push(
			{
				id: "export",
				label: "Export the report as Markdown",
				group: "Actions",
				keywords: "copy markdown",
				onSelect: exportMarkdown,
			},
			{
				id: "copy-link",
				label: "Copy link to this report",
				group: "Actions",
				keywords: "share url",
				onSelect: copyLink,
			},
		);
		for (const title of groups)
			items.push({
				id: `group:${slug(title)}`,
				label: `Go to ${title}`,
				group: "Checks",
				onSelect: () => goToGroup(`group-${slug(title)}`),
			});
	}
	for (const s of SAMPLES)
		items.push({
			id: `sample:${s.id}`,
			label: `Audit ${s.target.owner}/${s.target.name}`,
			group: "Samples",
			keywords: "example",
			href: `#/report?sample=${s.id}`,
		});
	return items.slice(0, MAX_COMMANDS);
}
