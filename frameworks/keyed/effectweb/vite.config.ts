import { defineConfig } from "vite";
import { effectweb } from "@effectweb/compiler/vite";
export default defineConfig({ base: "/frameworks/keyed/effectweb/dist/", plugins: [effectweb()] });
