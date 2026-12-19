import {paletteText, widgetPrompt, type Brief} from "../../domain/quote";

export function Review({brief}: {brief: Brief}) {
    return (
        <section className="review">
            <h3>Your website brief</h3>
            <dl>
                <dt>Contact</dt>
                <dd>{brief.email}</dd>
                <dt>Purpose</dt>
                <dd>{brief.purpose}</dd>
                <dt>Problem to solve</dt>
                <dd>{brief.problem}</dd>
                {brief.designPrompt && (
                    <>
                        <dt>Prompt 1 · Website brief</dt>
                        <dd>{brief.designPrompt}</dd>
                    </>
                )}
                <dt>Prompt 2 · ReactEdge integration</dt>
                <dd>{widgetPrompt(brief)}</dd>
                <dt>{brief.palette} palette</dt>
                <dd>{paletteText(brief)}</dd>
                <dt>Hosting</dt>
                <dd>{brief.hosting ? brief.domain + " · billed annually" : "Excluded"}</dd>
                <dt>Source code access</dt>
                <dd>{brief.code ? "Included" : "Excluded"}</dd>
            </dl>
        </section>
    );
}
