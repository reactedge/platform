import type {WidgetConfig} from "../../bootstrap/config/Config";
import {estimate, money, refund, type Brief} from "../../domain/quote";

export function Receipt({brief, config}: {brief: Brief; config: WidgetConfig}) {
    const {settings, data} = config;
    const {lines, discount, hosting, total, fee, balance} = estimate(brief, settings);
    return (
        <aside aria-label="Price breakdown">
            <h3>Your estimate</h3>
            <ul>
                {lines.map(({label, amount}) => (
                    <li key={label}>{label}<span>{money(amount * 100)}</span></li>
                ))}
                {discount > 0 && (
                    <li className="saving">{settings.discountPercent}% launch discount<span>−{money(discount)}</span></li>
                )}
                {hosting > 0 && (
                    <li>Hosting · first year<span>{money(hosting)}</span></li>
                )}
            </ul>
            <p className="total" aria-live="polite" aria-atomic="true">Total <strong>{money(total)}</strong></p>
            {hosting > 0 && <p>Hosting renews at {money(hosting)} per year.</p>}
            <p><b>{money(fee)} to start</b> · {money(balance)} remaining</p>
            <details>
                <summary>Terms and refunds</summary>
                <p>The starting payment counts towards your total. {refund(fee)}</p>
                {data.termsUrl && <a href={data.termsUrl} target="_blank" rel="noopener noreferrer">Full terms and conditions ↗</a>}
            </details>
        </aside>
    );
}
