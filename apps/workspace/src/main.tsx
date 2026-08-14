import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";
import "./exports.css";
import "./privacy.css";

const root = document.getElementById("root");
if (!root) throw new Error("Workspace root element not found");

createRoot(root).render(<StrictMode><App /></StrictMode>);
