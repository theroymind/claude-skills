import { createRoot } from "react-dom/client";
import { Board } from "./Board";

const root = document.querySelector("main");
if (root) createRoot(root).render(<Board />);
