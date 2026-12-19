import {Design} from "./Project/Design";
import type {QuestionProps} from "../../hooks/useBrief";

export function Project({brief, update}: QuestionProps) {
    return (
        <fieldset>
            <legend>Tell me about your website</legend>
            <label>
                What is the purpose of your website?
                <input value={brief.purpose} onChange={event => update({purpose: event.target.value})}
                    required pattern=".*\S.*" maxLength={180} placeholder="Showcase my garden design work" />
            </label>
            <label>
                What problem should it solve?
                <textarea value={brief.problem} required rows={4} maxLength={1000}
                    placeholder="Clients need to see past projects and request a visit."
                    onChange={event => {
                        const problem = event.target.value;
                        event.target.setCustomValidity(problem.trim() ? "" : "Describe the problem to solve.");
                        update({problem});
                    }} />
            </label>
            <Design brief={brief} update={update} />
            <label>
                Email for project follow-up
                <input type="email" required autoComplete="email" maxLength={254} value={brief.email} onChange={e => update({email: e.target.value})} />
            </label>
            <p>Your answers shape the brief and are included in the base price.</p>
        </fieldset>
    );
}
