import {TargetSelector} from "./build/target-selection.ts";
import {loadRegistry} from "./deployment/registry-loader.ts";
import {getConfig, loadConfig} from "./deployment/config.ts";
import {runCiVerification} from "./test/playwright-verification.ts";

const store = process.env.STORE_CODE;
if (store && !/^[a-zA-Z0-9_-]+$/.test(store)) throw new Error("Invalid STORE_CODE");
const target = store ? ".env." + store : await new TargetSelector().select();
// Never inherit a previous target's URL when the selected environment omits it.
delete process.env.SITEURL;
loadConfig(target);
const {storeCode, targetSiteUrl} = getConfig();
if (target !== ".env." + storeCode) throw new Error("Store configuration mismatch");
if (!targetSiteUrl || !/^https?:$/.test(new URL(targetSiteUrl).protocol)) {
    throw new Error(`Missing or invalid SITEURL in ${target}`);
}

await runCiVerification(loadRegistry(), process.argv.slice(2));
