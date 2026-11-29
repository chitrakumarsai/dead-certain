import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@dead-certain/ui/styles.css";
import "./styles.css";
import { Landing } from "./Landing";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");
const app = (
	<StrictMode>
		<Landing />
	</StrictMode>
);
// The build renders the start of the page into #root, and the server never
// sees a hash, so hydrate only that; anything else renders afresh (seo 9.3).
const isStart = location.hash === "" || location.hash === "#/";
if (root.hasChildNodes() && isStart) hydrateRoot(root, app);
else createRoot(root).render(app);
