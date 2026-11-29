import { Button } from "@dead-certain/ui";
import { useEffect, useRef, useState } from "react";

/** The button's id, so the command menu can run it and Dismiss can return focus to it. */
export const COPY_MARKDOWN_ID = "copy-markdown";

/** "Copy report as Markdown", with a by-hand fallback when the clipboard refuses (10.1 to 10.3). "Report copied" is the app's Toast (14.4). */
export function CopyMarkdown({
	text,
	onCopied,
}: {
	text: () => string;
	onCopied: (message: string) => void;
}) {
	const [byHand, setByHand] = useState<string | null>(null);
	const area = useRef<HTMLTextAreaElement>(null);
	useEffect(() => {
		if (byHand !== null) area.current?.select();
	}, [byHand]);

	const copy = async () => {
		const markdown = text();
		try {
			await navigator.clipboard.writeText(markdown);
			setByHand(null);
			onCopied("Report copied");
		} catch {
			setByHand(markdown);
		}
	};

	return (
		<div className="flex flex-col gap-2">
			<div>
				<Button id={COPY_MARKDOWN_ID} onClick={copy}>
					Copy report as Markdown
				</Button>
			</div>
			{byHand !== null && (
				<label className="flex flex-col gap-1 text-sys-small">
					Copy this text by hand.
					<textarea
						ref={area}
						readOnly
						rows={12}
						value={byHand}
						onFocus={(event) => event.currentTarget.select()}
						className="rounded-control border border-divider bg-surface p-2 font-mono text-mono text-text"
					/>
				</label>
			)}
		</div>
	);
}
