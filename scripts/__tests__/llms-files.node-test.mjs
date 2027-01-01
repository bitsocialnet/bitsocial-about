import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeReadme } from "../generate-llms-files.mjs";

test("README cleanup preserves JSX and TypeScript examples while rewriting prose links", () => {
  const examples = [
    "```jsx",
    "<article>",
    "  <h1>{name}</h1>",
    "</article>",
    "```",
    "",
    "~~~ts",
    "interface Metadata {",
    "  [key: string]: string;",
    "}",
    'const link = "[guide](guide.md)";',
    "~~~",
  ].join("\n");
  const raw = `# Example\n\n${examples}\n\n[guide]: guide.md`;
  assert.equal(
    sanitizeReadme(raw, "bitsocialnet/example"),
    `# Example\n\n${examples}\n\n[guide]: https://github.com/bitsocialnet/example/blob/HEAD/guide.md`,
  );
});
