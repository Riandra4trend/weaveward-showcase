import "@fontsource-variable/geist";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";
import { applyTheme, readTheme } from "./state/session";

const container = document.getElementById("root");
if (!container) throw new Error("The #root element is missing from index.html");

applyTheme(readTheme());

createRoot(container).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
