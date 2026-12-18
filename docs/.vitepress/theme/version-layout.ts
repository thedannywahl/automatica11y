import type { VersioningPluginInterface } from "@viteplus/versions/components/version-switcher.component.ts";
import { splitRoute } from "@viteplus/versions/fallback";

/** Which banner a page gets. The working copy is served as `next`, and every other version but the latest is archived. */
export function versionBannerKind(relativePath: string, versioning: VersioningPluginInterface): "next" | "archive" | "current" {
  const { version } = splitRoute(relativePath, versioning);
  if (!version || version === versioning.latestVersion) return "current";
  return version === "next" ? "next" : "archive";
}
