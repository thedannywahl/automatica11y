export const MIN_NODE_MAJOR = 22;
export const MIN_NODE_MINOR = 15;

/**
 * Check that the running Node is new enough.
 * @param {string} [nodeVersion]
 * @returns {import("./check.js").Problem[]}
 */
export function checkNode(nodeVersion = process.versions.node) {
  const [major, minor] = nodeVersion.split(".").map(Number);
  if (major > MIN_NODE_MAJOR || (major === MIN_NODE_MAJOR && minor >= MIN_NODE_MINOR)) return [];
  return [{ id: "node", message: `Node ${nodeVersion} is too old. automatica11y needs Node ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR} or newer.`, fix: `Install Node ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR} or newer from https://nodejs.org.` }];
}
