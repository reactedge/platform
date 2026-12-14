import type {Seller} from "../../domain/results.ts";

export function SellerCard({seller}: {seller: Seller}) {
    return (
        <li className="sellerCard">
            <h3>{seller.name}</h3>
            <ul className="specialities" aria-label="Specialities">
                {seller.specialities.map(name => <li key={name}>{name}</li>)}
            </ul>
            {seller.description && <p>{seller.description}</p>}
            {seller.distance != null && <span>{seller.distance.toFixed(1)} km away</span>}
            {seller.website && (
                <a href={seller.website} target="_blank" rel="noopener noreferrer">
                    Visit {seller.name}
                </a>
            )}
        </li>
    );
}
