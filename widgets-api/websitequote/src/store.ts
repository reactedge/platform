import {DatabaseSync} from "node:sqlite";
import {randomUUID, randomBytes, createHash} from "node:crypto";
import {mkdirSync} from "node:fs";
import {join} from "node:path";
import {contract, estimate, Problem, type Brief, type ProjectRecord} from "./model";

type Status = ProjectRecord["status"];
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export class Projects {
    readonly db: DatabaseSync;

    constructor(readonly folder: string) {
        mkdirSync(folder, {recursive: true, mode: 0o700});
        this.db = new DatabaseSync(join(folder, "quotes.sqlite"));
        this.db.exec(`PRAGMA busy_timeout=5000;
            CREATE TABLE IF NOT EXISTS quotes (
                id TEXT PRIMARY KEY, token TEXT UNIQUE, details TEXT, status TEXT,
                session TEXT UNIQUE, attempt INTEGER DEFAULT 0, reviewer TEXT
            )`);
    }

    submit(brief: Brief, expected: number) {
        const total = estimate(brief, contract.settings).total;
        if (total !== expected) throw new Problem("Pricing has changed. Refresh before submitting.", 409);
        const token = randomBytes(32).toString("hex");
        const project: ProjectRecord = {
            id: randomUUID(), created: new Date().toISOString(), status: "pending", brief, config: contract, due: total,
        };
        this.db.prepare("INSERT INTO quotes(id,token,details,status) VALUES(?,?,?,?)")
            .run(project.id, digest(token), JSON.stringify(project), project.status);
        return {project, token};
    }

    read(value: string, customer = false): ProjectRecord {
        const column = customer ? "token" : "id";
        const row = this.db.prepare(`SELECT details,status FROM quotes WHERE ${column}=?`)
            .get(customer ? digest(value) : value);
        if (!row) throw new Problem("Quote not found.", 404);
        return {...JSON.parse(String(row.details)), status: row.status};
    }

    transition(id: string, from: Status, to: Status, reviewer: string | null = null) {
        const result = this.db.prepare("UPDATE quotes SET status=?,reviewer=coalesce(?,reviewer) WHERE id=? AND status=?")
            .run(to, reviewer, id, from);
        if (!result.changes) throw new Problem("Project status has changed. Refresh and retry.", 409);
    }

    checkout(id: string) {
        const row = this.db.prepare("SELECT session,attempt FROM quotes WHERE id=? AND status='approved'").get(id);
        if (!row) throw new Problem("Human approval is required before payment.", 409);
        return {session: row.session as string | null, attempt: Number(row.attempt)};
    }

    saveSession(id: string, session: string, attempt: number) {
        const result = this.db.prepare(`UPDATE quotes SET session=?,attempt=attempt+1
            WHERE id=? AND status='approved' AND attempt=?`).run(session, id, attempt);
        if (!result.changes) throw new Problem("Checkout already requested. Refresh and retry.", 409);
    }
}
