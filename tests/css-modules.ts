import { createRequire } from "node:module";

// Node renders markup without Next's CSS Modules loader.
const loader = createRequire(import.meta.url);
loader.extensions[".css"] = module => { module.exports = {}; };
