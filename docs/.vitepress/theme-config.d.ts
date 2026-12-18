import "vitepress";

declare module "vitepress" {
  namespace DefaultTheme {
    interface Config {
      /** True while /next/ is a live preview. Set by the docs config, read by the layout. */
      preview?: boolean;
    }
  }
}
