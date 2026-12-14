import type {WidgetConfig} from "../bootstrap/config/Config.ts";
import {useSellerResults} from "../hooks/useSellerResults.ts";
import {SellerCard} from "./WidgetSellerlisting/SellerCard.tsx";
import {SpecialityFilter} from "./WidgetSellerlisting/SpecialityFilter.tsx";

function resultMessage(waiting: boolean, count: number) {
    if (waiting) return "Search to see matching traders.";
    if (!count) return "No sellers found.";
    return count === 1 ? "1 seller" : `${count} sellers`;
}

export function WidgetSellerlisting({config}: {config: WidgetConfig}) {
    const {waiting, visible, choices, selected, select} = useSellerResults();

    return (
        <section className="listing" aria-label={config.data.title}>
            <header className="listingHeader">
                <h2>{config.data.title}</h2>
                <p role="status">{resultMessage(waiting, visible.length)}</p>
            </header>
            {choices.length > 0 && (
                <SpecialityFilter choices={choices} selected={selected} select={select} />
            )}
            {visible.length > 0 && (
                <ul className="sellerGrid">
                    {visible.map(seller => <SellerCard key={seller.id} seller={seller} />)}
                </ul>
            )}
        </section>
    );
}
