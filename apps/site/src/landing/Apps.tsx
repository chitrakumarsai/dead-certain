import { FeatureCard } from "@dead-certain/ui";
import { links } from "./config";

const APPS = [
	{
		name: "Claim Check",
		href: links.claimCheck,
		does: "Works out how much of a hospital bill a sample health policy pays, with the clause behind every deduction.",
		mode: "Consultation: a policyholder answers questions and gets the amount paid.",
	},
	{
		name: "Pre-Flight",
		href: links.preFlight,
		does: "Checks a public GitHub repository against a submission checklist, with the rule and evidence behind each check.",
		mode: "Audit: a developer submits a public GitHub repository and gets pass or fail for each checklist item.",
	},
];

/** The two apps on the same engine (requirements 5.1, 11.6, 14.3). */
export function Apps() {
	return (
		<section
			data-rise
			data-print-hide
			aria-labelledby="apps-heading"
			className="pt-24"
		>
			<h2
				id="apps-heading"
				className="text-center font-doc text-h2 font-semibold"
			>
				Two apps on the same engine
			</h2>
			<div className="grid gap-4 pt-12 md:grid-cols-2">
				{APPS.map((app) => (
					<div key={app.name} data-tilt>
						<FeatureCard
							hasEffects
							title={
								// The name stays the link; its target covers the whole card (p-6 = 24 px).
								// 48 px, not 44: the tilt's start angle shortens the box below the fold.
								<a
									href={app.href}
									className="inline-flex min-h-12 items-center font-doc text-h2 after:absolute after:-inset-6 after:rounded-card"
								>
									{app.name}
								</a>
							}
						>
							<p className="text-sys-body">{app.does}</p>
							<p className="pt-2 text-text-tertiary">{app.mode}</p>
						</FeatureCard>
					</div>
				))}
			</div>
		</section>
	);
}
