import { readFile } from "node:fs/promises";
import ts from "typescript";

export async function loadTypeScript(relativePath) {
  const fileUrl = new URL(relativePath, import.meta.url);
  const source = await readFile(fileUrl, "utf8");

  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
    },
  });

  const encoded = Buffer.from(outputText).toString("base64");

  return import(`data:text/javascript;base64,${encoded}`);
}
