import type {WidgetConfig} from "../../bootstrap/config/Config";
import {palettes, money, offered} from "../../domain/quote";
import type {QuestionProps} from "../../hooks/useBrief";

type Props = QuestionProps & {rates: WidgetConfig["settings"]};
const names = Object.keys(palettes) as (keyof typeof palettes)[];

export function Palette({brief, update, rates}: Props) {
    const custom = brief.palette === "Other";
    return (
        <fieldset>
            <legend>Which colours suit your site?</legend>
            {names.map(name => (
                <label key={name} className="option">
                    <input type="radio" name="palette" checked={brief.palette === name} onChange={() => update({palette: name})} />
                    {name}
                    <span className="swatches">
                        {palettes[name].map(hex => (
                            <span key={hex} title={hex} style={{backgroundColor: hex}} />
                        ))}
                    </span>
                </label>
            ))}
            <label className="option">
                <input type="radio" name="palette" checked={custom} onChange={() => update({palette: "Other"})} />
                Other
                <strong>+{money(offered(rates.customPalette, rates))}</strong>
            </label>
            {custom && (
                <label>
                    <a href="https://coolors.co/generate" target="_blank" rel="noopener noreferrer">Create a palette on Coolors ↗</a>
                    Paste the palette link or hex colours
                    <input required pattern=".*\S.*" maxLength={250} value={brief.colours} onChange={e => update({colours: e.target.value})} />
                </label>
            )}
        </fieldset>
    );
}
