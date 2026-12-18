/// <reference path="../shims.d.ts" />

import DefaultTheme from "vitepress/theme";
import VersionSwitcher from "@viteplus/versions/components/version-switcher.component.vue";
import { installVersionFallback } from "@viteplus/versions/fallback";
import type { Theme } from "vitepress";
import { useData } from "vitepress";
import { h } from "vue";
import VersionBanner from "./VersionBanner.vue";
import { versionBannerKind } from "./version-layout.ts";
import "@pantoken/css/style.lean.css";
import "@pantoken/plugin-custom-theme-colors/custom-theme-colors.css";
import "@pantoken/components/fonts.css";
import "./custom.css";

/** Picks the banner for the version being read, and keeps the rest of VitePress's layout. */
const VersionedLayout = {
  setup() {
    const { page, theme } = useData();
    return () => h(VersionBanner, { kind: versionBannerKind(page.value.relativePath, theme.value.versioning) });
  },
};

export default {
  extends: DefaultTheme,
  Layout: VersionedLayout,
  enhanceApp({ app, router, siteData }) {
    app.component("VersionSwitcher", VersionSwitcher);
    installVersionFallback(router, siteData);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.pantokenColor = "plum";
      const content = document.getElementById("VPContent");
      content?.setAttribute("tabindex", "-1");
      if (content?.classList.contains("is-home")) content.setAttribute("role", "main");
    }
  },
} satisfies Theme;