import {designLimit, integrationTemplate} from "../../../domain/design";
import type {QuestionProps} from "../../../hooks/useBrief";

export function Integration({brief, update}: QuestionProps) {
    return (
        <fieldset className="design">
            <legend>Prompt 2 · ReactEdge integration</legend>
            {brief.extras.length ? (
                <>
                    <label>
                        How should the selected widgets fit into the site?
                        <textarea rows={8} maxLength={designLimit} value={brief.integrationPrompt ?? integrationTemplate}
                            onChange={event => update({integrationPrompt: event.target.value})}
                            placeholder="Add your own instructions or leave blank to use the standard integration." />
                    </label>
                    <button type="button" className="quiet" onClick={() => update({integrationPrompt: integrationTemplate})}>
                        Restore integration prompt
                    </button>
                </>
            ) : (
                <p>Select features above to customise how ReactEdge widgets replace the static sections.</p>
            )}
        </fieldset>
    );
}
