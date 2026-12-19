import {build} from "vite";
import {buildNpmPackage} from "../../../packages/widget-build/shared-resources/widget-preset/buildNpmPackage.mjs";
await buildNpmPackage(build);
