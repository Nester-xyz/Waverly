import React from "react";
import { createRoot } from "react-dom/client";
import Index from "../Components/Index";

const container = document.createElement("div");
document.body.appendChild(container);
createRoot(container).render(<Index />);
