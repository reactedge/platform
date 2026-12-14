import {useId} from "react";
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
    const titleId = useId();
    const {waiting, visible, choices, selected, select} = useSellerResults();

    return (
        <section className="listing" aria-labelledby={titleId}>
            <header className="listingHeader">
                <h2 id={titleId}>{config.data.title}</h2>
                <p role="status">{resultMessage(waiting, visible.length)}</p>
            </header>
            {choices.length > 0 && (
                <SpecialityFilter titleId={titleId} choices={choices} selected={selected} select={select} />
            )}
            {visible.length > 0 && (
                <ul className="sellerGrid">
                    {visible.map(seller => <SellerCard key={seller.id} seller={seller} />)}
                </ul>
            )}
        </section>
    );
}
