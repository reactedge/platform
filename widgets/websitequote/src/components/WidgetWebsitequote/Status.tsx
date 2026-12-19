import {money, statuses} from "../../domain/quote";
import type {useProject} from "../../hooks/useProject";
import {Review} from "./Review";

type Props = Pick<ReturnType<typeof useProject>, "actions" | "busy"> & {
    project: NonNullable<ReturnType<typeof useProject>["project"]>;
};

export function Status({project, actions, busy}: Props) {
    const {status, id, due, brief} = project;
    return (
        <section className="tracking">
            <h3 aria-live="polite">{statuses[status]}</h3>
            <p>Reference {id}</p>
            {status === "pending" && <p>A reviewer will check the brief and follow up by email if needed. Return here to check approval.</p>}
            {status === "approved" && (
                <button type="button" disabled={busy} onClick={actions.start}>Start my website now · Pay {money(due)}</button>
            )}
            {status === "ready" && <p>Our team will configure deployment credentials securely before delivery.</p>}
            {status === "blocked" && <p>The team needs to review the build. No additional payment is required.</p>}
            <footer>
                <button type="button" className="quiet" disabled={busy} onClick={actions.check}>Refresh status</button>
                <button type="button" disabled={busy} onClick={actions.save}>Download PDF</button>
            </footer>
            <Review brief={brief} />
        </section>
    );
}
