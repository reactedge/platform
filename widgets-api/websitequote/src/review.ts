import "./config";
import {userInfo} from "node:os";
import {widgetPrompt} from "./integration";
import {build} from "./build";
import {Projects} from "./store";
import {registration} from "./model";

const store = new Projects(process.env.QUOTE_DATA || "./data");
const [, , command, id, flag] = process.argv;

async function approve(reference: string) {
    const {brief} = store.read(reference);
    if (flag !== "--verified") throw new Error("Review all details and verify domain control first. Confirm with --verified.");
    if (brief.hosting && !await registration(brief.domain)) throw new Error("Verify registration and nameservers.");
    store.transition(reference, "pending", "approved", userInfo().username);
}

async function review() {
    if (command === "list") return store.db.prepare("SELECT id,status,reviewer FROM quotes").all();
    if (!id) throw new Error("Provide a project reference");
    switch (command) {
        case "approve": await approve(id); break;
        case "retry":
            store.transition(id, "blocked", "building");
            await build(store, id);
            break;
        case "delivered": store.transition(id, "ready", "delivered"); break;
        case "show": break;
        default: throw new Error("Use list, show, approve, retry or delivered");
    }
    const project = store.read(id);
    return {...project, integrationPrompt: widgetPrompt(project.brief.extras)};
}
process.stdout.write(JSON.stringify(await review(), null, 2) + "\n");
store.db.close();
