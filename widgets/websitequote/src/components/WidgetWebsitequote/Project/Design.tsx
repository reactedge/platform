import {designChoices, designLimit, designPrompts, type DesignChoice} from "../../../domain/design";
import {useDesign} from "../../../hooks/useDesign";
import type {QuestionProps} from "../../../hooks/useBrief";

export function Design({brief, update}: QuestionProps) {
    const {choice, choose} = useDesign({brief, update});
    return (
        <fieldset className="design">
            <legend>Prompt 1 · What should your website include?</legend>
            <label>
                Choose a starting point
                <select value={choice} onChange={event => choose(event.target.value as DesignChoice)}>
                    {designChoices.map(key => (
                        <option key={key} value={key}>{designPrompts[key].label}</option>
                    ))}
                </select>
            </label>
            <label>
                Edit your website brief
                <textarea key={choice} required rows={10} maxLength={designLimit} value={brief.designPrompt}
                    placeholder="Describe the pages, layout, content, brand and what visitors should be able to do."
                    onChange={event => {
                        const designPrompt = event.target.value;
                        event.target.setCustomValidity(designPrompt.trim() ? "" : "Describe your website.");
                        update({designPrompt});
                    }} />
            </label>
            <small>{brief.designPrompt.length} / {designLimit} characters · Choose colours next.</small>
            <p>The base quote covers one static page. A reviewer will confirm any additional pages or functionality before payment.</p>
        </fieldset>
    );
}
