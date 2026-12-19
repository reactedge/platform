import type {useProject} from "../../hooks/useProject";
import type {WidgetConfig} from "../../bootstrap/config/Config";
import {estimate} from "../../domain/quote";
import {steps, type QuestionProps} from "../../hooks/useBrief";
import {Project} from "./Project";
import {Palette} from "./Palette";
import {Extras} from "./Extras";
import {Review} from "./Review";

type Props = QuestionProps & {config: WidgetConfig; step: number; submission: Pick<ReturnType<typeof useProject>, "busy" | "send">; navigate: (next: number) => void};

export function Questions({step, navigate, brief, update, config, submission}: Props) {
    const review = step === steps.length - 1;
    return (
        <form key={step} onSubmit={event => {
            event.preventDefault();
            if (review) submission.send(brief, estimate(brief, config.settings).total);
            else navigate(step + 1);
        }}>
            {step === 0 && <Project brief={brief} update={update} />}
            {step === 1 && <Palette brief={brief} update={update} rates={config.settings} />}
            {step === 2 && <Extras brief={brief} update={update} config={config} />}
            {review && <Review brief={brief} />}
            {review && <p>A person will review your brief before payment. You can download the PDF after submitting.</p>}
            <footer>
                {step > 0 && (
                    <button type="button" disabled={submission.busy} className="quiet" onClick={() => navigate(step - 1)}>Back</button>
                )}
                <button disabled={submission.busy} type="submit">{review ? "Submit for approval" : step === 2 ? "Review quote" : "Continue"}</button>
            </footer>
        </form>
    );
}
