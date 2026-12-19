import {designChoices, designLimit, designPrompts, type DesignChoice} from "../../../domain/design";
import {useDesign} from "../../../hooks/useDesign";
import type {QuestionProps} from "../../../hooks/useBrief";

export function Design({brief, update}: QuestionProps) {
    const {choice, choose} = useDesign({brief, update});
    return (
        <fieldset className="design">
            <legend>How should your website look and feel?</legend>
            <label>
                Choose a starting point
                <select value={choice} onChange={event => choose(event.target.value as DesignChoice)}>
                    {designChoices.map(key => (
                        <option key={key} value={key}>{designPrompts[key].label}</option>
                    ))}
                </select>
            </label>
            <label>
                Edit your design prompt
                <textarea key={choice} required rows={5} maxLength={designLimit} value={brief.designPrompt}
                    placeholder="Describe the layout, typography and mood, or choose a starting point above."
                    onChange={event => {
                        const designPrompt = event.target.value;
                        event.target.setCustomValidity(designPrompt.trim() ? "" : "Describe the look and feel you want.");
                        update({designPrompt});
                    }} />
            </label>
            <small>{brief.designPrompt.length} / {designLimit} characters · Choose colours next.</small>
        </fieldset>
    );
}
