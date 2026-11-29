import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles.css";
import { Root } from "./Root";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");
// The build renders the start route into #root, and the server never sees a
// hash, so hydrate only that; any other route renders afresh (seo 9.3).
const isStart = location.hash === "" || location.hash === "#/";
if (root.hasChildNodes() && isStart) hydrateRoot(root, <Root />);
else createRoot(root).render(<Root />);
