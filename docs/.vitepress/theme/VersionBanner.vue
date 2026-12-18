<script setup lang="ts">
import { useVersionSwitcher } from "@viteplus/versions/components/version-switcher.component";
import { useData } from "vitepress";
import { banner, type BannerRule, type BannerThemeConfig } from "vitepress-plugin-banner";
import { computed } from "vue";

const props = defineProps<{ kind: "next" | "archive" | "current" }>();
const { theme, frontmatter } = useData<BannerThemeConfig & { versioning: { latestVersion: string } }>();
const { createVersionMenuItem } = useVersionSwitcher({});
const layout = computed(() => {
  const value: unknown = frontmatter.value.layout;
  return typeof value === "string" || typeof value === "boolean" ? value : undefined;
});

/** Show the rule for this kind of page, and point its link at the latest version of the page being read. */
function resolveRule(rule: Readonly<BannerRule>): BannerRule | false {
  if (rule.id !== props.kind) return false;
  return {
    ...rule,
    link: {
      href: createVersionMenuItem(theme.value.versioning.latestVersion).link,
      text: rule.link?.text ?? "View the current release.",
    },
  };
}
</script>

<template>
  <banner.Layout :layout="layout" :resolve-rule="resolveRule">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </banner.Layout>
</template>
