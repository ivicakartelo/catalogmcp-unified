import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Catalog from "./catalog.js";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Catalog />
  </BrowserRouter>
);