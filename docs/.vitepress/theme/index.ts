/// <reference path="../shims.d.ts" />

import DefaultTheme from "vitepress/theme";
import VersionSwitcher from "@viteplus/versions/components/version-switcher.component.vue";
import { installVersionFallback } from "@viteplus/versions/fallback";
import { banner } from "vitepress-plugin-banner";
import type { Theme } from "vitepress";
import "@pantoken/css/style.lean.css";
import "@pantoken/plugin-custom-theme-colors/custom-theme-colors.css";
import "@pantoken/components/fonts.css";
import "./custom.css";

export default {
  extends: DefaultTheme,
  Layout: banner.Layout,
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