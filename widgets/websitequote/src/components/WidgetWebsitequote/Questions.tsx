import type {WidgetConfig} from "../../bootstrap/config/Config";
import {summary} from "../../domain/quote";
import {steps, type QuestionProps} from "../../hooks/useBrief";
import {Project} from "./Project";
import {Palette} from "./Palette";
import {Extras} from "./Extras";
import {Review} from "./Review";

type Props = QuestionProps & {config: WidgetConfig; step: number; navigate: (next: number) => void};

export function Questions({step, navigate, brief, update, config}: Props) {
    const review = step === steps.length - 1;
    return (
        <form key={step} onSubmit={event => {
            event.preventDefault();
            if (!review) navigate(step + 1);
        }}>
            {step === 0 && <Project brief={brief} update={update} />}
            {step === 1 && <Palette brief={brief} update={update} rates={config.settings} />}
            {step === 2 && <Extras brief={brief} update={update} config={config} />}
            {review && <Review brief={brief} />}
            <footer>
                {step > 0 && (
                    <button type="button" className="quiet" onClick={() => navigate(step - 1)}>Back</button>
                )}
                {review ? (
                    <a className="save" download="website-quote.txt"
                        href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary(brief, config))}>
                        Download quote
                    </a>
                ) : (
                    <button type="submit">{step === 2 ? "Review quote" : "Continue"}</button>
                )}
            </footer>
        </form>
    );
}
