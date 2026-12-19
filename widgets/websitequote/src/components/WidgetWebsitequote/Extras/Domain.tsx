import {domainNotice} from "../../../domain/quote";
import type {QuestionProps} from "../../../hooks/useBrief";

export function Domain({brief, update}: QuestionProps) {
    return (
        <fieldset className="domain">
            <legend>Which registered domain will you use?</legend>
            <label>
                Domain without https:// or www
                <input required value={brief.domain} placeholder="example.co.uk" maxLength={253}
                    pattern="[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}" autoCapitalize="none" spellCheck={false}
                    onChange={event => update({domain: event.target.value, confirmed: false})} />
            </label>
            <label className="option">
                <input type="checkbox" required checked={brief.confirmed} onChange={event => update({confirmed: event.target.checked})} />
                {domainNotice}
            </label>
        </fieldset>
    );
}
