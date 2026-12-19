import {Integration} from "./Extras/Integration";
import {Domain} from "./Extras/Domain";
import {featureLabels, type WidgetConfig} from "../../bootstrap/config/ConfigSchema";
import {features, money, offered} from "../../domain/quote";
import type {QuestionProps} from "../../hooks/useBrief";

export function Extras({brief, update, config}: QuestionProps & {config: WidgetConfig}) {
    const {settings, data} = config;
    const {extras} = brief;
    function toggle(id: typeof features[number]) {
        update({extras: extras.includes(id) ? extras.filter(item => item !== id) : [...extras, id]});
    }
    return (
        <fieldset>
            <legend>Which ReactEdge features do you need?</legend>
            <p>All optional. Prices include any launch discount.</p>
            {features.map(id => (
                <label className="option" key={id}>
                    <input type="checkbox" checked={extras.includes(id)} onChange={() => toggle(id)} />
                    {featureLabels[id]}
                    <strong>+{money(offered(settings.features[id], settings))}</strong>
                </label>
            ))}
            <Integration brief={brief} update={update} />
            <label className="option">
                <input type="checkbox" checked={brief.hosting} onChange={e => update({hosting: e.target.checked})} />
                Include hosting
                <strong>+{money(settings.annualHosting * 100)}/year</strong>
            </label>
            <p>{data.hostingSpec}</p>
            {brief.hosting && <Domain brief={brief} update={update} />}
            <label className="option">
                <input type="checkbox" checked={brief.code} onChange={e => update({code: e.target.checked})} />
                Access the source code
                <strong>+{money(offered(settings.sourceCode, settings))}</strong>
            </label>
        </fieldset>
    );
}
