import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/react";

// Slow machines can need more than the default second
configure({ asyncUtilTimeout: 5000 });
