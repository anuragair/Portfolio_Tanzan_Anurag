// Single-source form of QueryService.buildContext in anuragair/goocoder (7f9dc8c).
// These snippets are selected by topic, so there is no vector similarity score.
export function repoContext(path: string, content: string) {
  const name = content.match(/export function (\w+)/)?.[1];
  const metadata = name ? "Language: TypeScript | Type: function" : "Language: YAML | Type: workflow";
  return ["--- Source 1: " + path + " (" + (name || "build") + ") ---", metadata, "", content].join(
    "\n",
  );
}
