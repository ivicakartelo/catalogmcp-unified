import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Catalog from "./Catalog.js";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Catalog />
  </BrowserRouter>
);