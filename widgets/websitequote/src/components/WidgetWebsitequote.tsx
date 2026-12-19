import type {WidgetConfig} from "../bootstrap/config/Config";
import {useProject} from "../hooks/useProject";
import {Status} from "./WidgetWebsitequote/Status";
import {money, offered, statuses} from "../domain/quote";
import {Step} from "./WidgetWebsitequote/Step";
import {useBrief} from "../hooks/useBrief";
import {Questions} from "./WidgetWebsitequote/Questions";
import {Receipt} from "./WidgetWebsitequote/Receipt";

export function WidgetWebsitequote({config}: {config: WidgetConfig}) {
    const {dialog, heading, step, brief, update, navigate} = useBrief();
    const {project, actions, busy, error, send} = useProject();
    const {settings, data} = config;
    return (
        <section className="assistant" aria-label="Website quote">
            <header className="invitation">
                <h2>{data.title}</h2>
                <p>I can build your one-page website from {money(offered(settings.base, settings))}. Hosting is optional.</p>
                <button type="button" onClick={() => dialog.current?.showModal()}>
                    {project ? statuses[project.status] + " · View quote" : "Get my website quote"}
                </button>
            </header>
            <dialog ref={dialog} aria-label="Website quote builder">
                <Step step={step} heading={heading} project={!!project} close={() => dialog.current?.close()} />
                {error && <p role="alert">{error}</p>}
                <section className="builder" aria-label="Website requirements">
                    {project ? (
                        <Status project={project} actions={actions} busy={busy} />
                    ) : (
                        <Questions step={step} navigate={navigate} brief={brief} update={update} config={config} submission={{busy, send}} />
                    )}
                    <Receipt brief={project?.brief ?? brief} config={project?.config ?? config} />
                </section>
            </dialog>
        </section>
    );
}
