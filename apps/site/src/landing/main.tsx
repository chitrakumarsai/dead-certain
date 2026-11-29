import { AppShell, type XrayTarget } from "@dead-certain/ui";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@dead-certain/ui/styles.css";
import "./styles.css";
import { Apps } from "./Apps";
import { LANDING_COMMANDS } from "./commands";
import { compiledKb, NAV } from "./config";
import { Hero } from "./Hero";
import { STEP_RULE } from "./hero/config";
import { heroModel } from "./hero/model";
import { isKnowledgeBase } from "./kbShape";
import { Scaffold } from "./Scaffold";
import { Steps } from "./Steps";
import { steps } from "./stepsData";

const kb = isKnowledgeBase(compiledKb) ? compiledKb : null;
// Worked out once, before the first paint, so the verdict needs no placeholder (2.10).
const model = kb === null ? null : heroModel(kb);
const stepsData = kb === null ? null : steps(kb, STEP_RULE);
const hasVerdict = model !== null && !("kind" in model);

/** Marks each [data-rise] section risen once it enters the view (requirement 11.3). */
function useRiseOnce(): void {
	useEffect(() => {
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries)
				if (entry.isIntersecting) {
					entry.target.setAttribute("data-risen", "");
					observer.unobserve(entry.target);
				}
		});
		for (const el of document.querySelectorAll("[data-rise]"))
			observer.observe(el);
		return () => observer.disconnect();
	}, []);
}

function Landing() {
	const [open, setOpen] = useState<XrayTarget | null>(null);
	useRiseOnce();
	return (
		<AppShell appName="" nav={NAV} commands={LANDING_COMMANDS}>
			<Hero
				model={model}
				open={open}
				onOpen={setOpen}
				onClose={() => setOpen(null)}
			/>
			<Steps
				data={stepsData}
				{...(hasVerdict
					? { onOpenProof: () => setOpen({ kind: "verdict" }) }
					: {})}
			/>
			<Apps />
			<Scaffold />
		</AppShell>
	);
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");
createRoot(root).render(
	<StrictMode>
		<Landing />
	</StrictMode>,
);
