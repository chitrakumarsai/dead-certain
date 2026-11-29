import type { FactValue, LineItem } from "@dead-certain/engine";
import { AnswersRail, AppShell, Sheet, Toast } from "@dead-certain/ui";
import { StrictMode, useMemo, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import type { KnowledgeBase } from "@dead-certain/engine";
import { deriveFacts } from "../collectors/derive";
import { CHECKLIST, validateChecklists } from "./checklists";
import { commandsFor } from "./commands";
import { labelFor, kb as loadedKb } from "./kb";
import { buildReport } from "./report/audit";
import { runFor } from "./run/controller";
import { useRun } from "./run/useRun";
import { COPY_MARKDOWN_ID } from "./screens/CopyMarkdown";
import { ErrorScreen } from "./screens/Errors";
import { LoadFailure } from "./screens/LoadFailure";
import { Report, withSlashBreak } from "./screens/Report";
import { Start } from "./screens/Start";
import { Steps } from "./screens/Steps";
import { XrayReport } from "./screens/Xray";

const NAV = [{ label: "Pre-Flight", href: "#/", current: true }];

const subscribe = (onChange: () => void) => {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
};
const useHash = () => useSyncExternalStore(subscribe, () => location.hash);

const display = (value: FactValue) =>
	value === true ? "Yes" : value === false ? "No" : String(value);

function App({ kb }: { kb: KnowledgeBase }) {
	const hash = useHash();
	const [attempt, setAttempt] = useState(0);
	const [run, dispatch] = useRun(hash, attempt);
	// The check whose proof is open on film; a new run closes it.
	const [open, setOpen] = useState<{ runId: number; fact: string } | null>(
		null,
	);
	// A copy confirmation belongs to the run it was made on; a new run drops it (14.4).
	const runId = run.phase === "report" ? run.runId : -1;
	const [toast, setToast] = useState<{
		runId: number;
		message: string;
		ok: boolean;
	} | null>(null);
	const notify = (message: string, ok = true) =>
		setToast({ runId, message, ok });
	const onOpen = (item: LineItem) => {
		if (run.phase === "report") setOpen({ runId: run.runId, fact: item.fact });
	};

	const derived = useMemo(
		() => (run.phase === "report" ? deriveFacts(run.snapshot, kb) : null),
		[run, kb],
	);
	const report = useMemo(() => {
		if (run.phase !== "report" || derived === null) return null;
		return buildReport({
			kb,
			checklist: CHECKLIST,
			snapshot: run.snapshot,
			derived,
			answers: run.answers,
		});
	}, [run, derived, kb]);

	let page: React.ReactNode;
	let rail: React.ReactNode;
	if (run.phase === "idle")
		// An unknown sample or an unreadable repo asks for no run, so it gets the start screen.
		page = runFor(hash).kind === "none" ? <Start /> : <Sheet>{null}</Sheet>;
	else if (run.phase === "collecting" || run.phase === "error")
		page = (
			<Sheet as="section" aria-labelledby="run-heading">
				<h1
					id="run-heading"
					className="pb-4 font-doc text-summary font-semibold"
				>
					{withSlashBreak(
						`Checking ${run.target.owner}/${run.target.name}`,
						`${run.target.owner}/${run.target.name}`,
					)}
				</h1>
				<Steps steps={run.steps} />
				{run.phase === "error" && (
					<ErrorScreen
						error={run.error}
						target={run.target}
						onRetry={() => setAttempt((n) => n + 1)}
					/>
				)}
			</Sheet>
		);
	else if (report !== null) {
		const entries = Object.entries(run.answers).map(([fact, value]) => ({
			fact,
			label: labelFor(kb, fact),
			display: display(value),
			value,
		}));
		// On the report the stage hosts the rail, so it folds up beside the film.
		const railNode =
			entries.length > 0 ? (
				<AnswersRail
					answers={entries}
					onChange={(fact) => dispatch({ type: "reopen", fact })}
				/>
			) : undefined;
		page = (
			<XrayReport
				kb={kb}
				view={report}
				evidence={derived?.evidence ?? {}}
				open={open !== null && open.runId === run.runId ? open.fact : null}
				onClose={() => setOpen(null)}
				onChangeAnswer={(fact) => {
					setOpen(null);
					dispatch({ type: "reopen", fact });
				}}
				rail={railNode}
			>
				<Report
					key={run.runId}
					kb={kb}
					view={report}
					answers={run.answers}
					origin={run.origin}
					takenAt={run.snapshot.takenAt}
					{...(run.reopened === undefined ? {} : { reopened: run.reopened })}
					onAnswer={(fact, value) => dispatch({ type: "answer", fact, value })}
					onOpen={onOpen}
					onCopied={notify}
				/>
			</XrayReport>
		);
	}

	// A run's page is at least one screen tall from its first step, so the
	// footer starts below the fold and does not jump when the report replaces
	// the steps (11.8).
	const onRun = run.phase !== "idle" || hash.startsWith("#/report");
	const commands = commandsFor({
		groups: report === null ? null : report.groups.map((g) => g.title),
		exportMarkdown: () => document.getElementById(COPY_MARKDOWN_ID)?.click(),
		copyLink: async () => {
			try {
				await navigator.clipboard.writeText(location.href);
				notify("Link copied");
			} catch {
				notify("Copy the link from the address bar", false);
			}
		},
		goToGroup: (id) => document.getElementById(id)?.focus(),
	});
	return (
		<AppShell appName="Pre-Flight" nav={NAV} rail={rail} commands={commands}>
			{onRun ? (
				<div data-run-page className="min-h-svh">
					{page}
				</div>
			) : (
				page
			)}
			{/* On a phone a fixed toast covers the page, so it sits in the flow there (as in Claim Check). */}
			<div className="flex justify-center pt-6 md:pointer-events-none md:fixed md:inset-x-0 md:bottom-6 md:px-4 md:pt-0">
				<div className="pointer-events-auto">
					<Toast
						message={
							toast !== null && toast.runId === runId ? toast.message : null
						}
						isConfirmed={toast?.ok ?? false}
						onDismiss={() => {
							setToast(null);
							// Dismiss takes the focused button away; focus goes to the copy button.
							document.getElementById(COPY_MARKDOWN_ID)?.focus();
						}}
					/>
				</div>
			</div>
		</AppShell>
	);
}

/** The rules load and agree with the checklist, or the page says they did not load (1.9, 1.10). */
function loads(kb: KnowledgeBase | null): kb is KnowledgeBase {
	if (kb === null) return false;
	const check = validateChecklists(kb);
	if (!check.ok && import.meta.env.DEV)
		console.error(`Pre-Flight checklist: ${check.problem}`);
	return check.ok;
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");
createRoot(root).render(
	<StrictMode>
		{loads(loadedKb) ? (
			<App kb={loadedKb} />
		) : (
			<AppShell appName="Pre-Flight" nav={NAV}>
				<LoadFailure />
			</AppShell>
		)}
	</StrictMode>,
);
