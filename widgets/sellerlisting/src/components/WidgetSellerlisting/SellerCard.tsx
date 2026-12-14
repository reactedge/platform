import type {Seller} from "../../domain/results.ts";

export function SellerCard({seller}: {seller: Seller}) {
    const [category, ...specialities] = seller.specialities;

    return (
        <li className="sellerCard">
            <header>
                <p className="sellerCategory">{category}</p>
                <h3>{seller.name}</h3>
            </header>
            {specialities.length > 0 && (
                <ul className="specialities" aria-label="Specialities">
                    {specialities.map(name => <li key={name}>{name}</li>)}
                </ul>
            )}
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
