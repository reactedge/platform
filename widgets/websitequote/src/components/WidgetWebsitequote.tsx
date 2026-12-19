import type {WidgetConfig} from "../bootstrap/config/Config";
import {money, offered} from "../domain/quote";
import {steps, useBrief} from "../hooks/useBrief";
import {Questions} from "./WidgetWebsitequote/Questions";
import {Receipt} from "./WidgetWebsitequote/Receipt";

export function WidgetWebsitequote({config}: {config: WidgetConfig}) {
    const {dialog, heading, step, brief, update, navigate} = useBrief();
    const {settings, data} = config;
    return (
        <section className="assistant" aria-label="Website quote">
            <header className="invitation">
                <h2>{data.title}</h2>
                <p>I can build your one-page website from {money(offered(settings.base, settings))}. Hosting is optional.</p>
                <button type="button" onClick={() => dialog.current?.showModal()}>Get my website quote</button>
            </header>
            <dialog ref={dialog} aria-label="Website quote builder">
                <header className="step">
                    <span>Website quote · {step + 1} of {steps.length}</span>
                    <button className="quiet" type="button" onClick={() => dialog.current?.close()}>Close</button>
                    <h2 ref={heading} tabIndex={-1} aria-live="polite">{steps[step]}</h2>
                    <progress value={step + 1} max={steps.length} aria-label="Quote progress" />
                </header>
                <section className="builder" aria-label="Website requirements">
                    <Questions step={step} navigate={navigate} brief={brief} update={update} config={config} />
                    <Receipt brief={brief} config={config} />
                </section>
            </dialog>
        </section>
    );
}
