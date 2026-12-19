import {palettes, type Brief} from "../../domain/quote";

export function Review({brief}: {brief: Brief}) {
    return (
        <section className="review">
            <h3>Your website brief</h3>
            <dl>
                <dt>Purpose</dt>
                <dd>{brief.purpose}</dd>
                <dt>Problem to solve</dt>
                <dd>{brief.problem}</dd>
                <dt>{brief.palette} palette</dt>
                <dd>{brief.palette === "Other" ? brief.colours : palettes[brief.palette].join(" ")}</dd>
                <dt>Hosting</dt>
                <dd>{brief.hosting ? "Billed annually" : "Excluded"}</dd>
                <dt>Source code access</dt>
                <dd>{brief.code ? "Included" : "Excluded"}</dd>
            </dl>
            <p>Save your brief and itemised estimate. This won’t place an order or take payment.</p>
        </section>
    );
}
