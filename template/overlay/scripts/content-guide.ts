/** Writes EDITOR_GUIDE.md: `npm run content:guide`. */
import { writeFileSync } from "node:fs";

import { editorGuide } from "./guide";

writeFileSync("EDITOR_GUIDE.md", editorGuide());
console.log("Wrote EDITOR_GUIDE.md");
