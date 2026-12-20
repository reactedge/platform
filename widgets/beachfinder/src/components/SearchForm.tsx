import type { FormEvent } from "react";
import type { WidgetConfig } from "../bootstrap/config/Config.ts";

type Props = {
    data: WidgetConfig["data"];
    postcode?: string;
    radiusMiles?: number;
    loading?: boolean;
    setPostcode?: (value: string) => void;
    setRadiusMiles?: (value: number) => void;
    submitSearch?: (event: FormEvent<HTMLFormElement>) => void;
};

export function SearchForm({
    data, postcode = "", radiusMiles = 10, loading = false,
    setPostcode, setRadiusMiles, submitSearch,
}: Props) {
    return (
        <>
            <header className="beachfinder__header">
                <p className="beachfinder__eyebrow">Find your coast</p>
                <h2 id="beachfinder-title" data-beachfinder-title>{data.title}</h2>
                {data.description && <p>{data.description}</p>}
            </header>
            <form className="beachfinder__form" onSubmit={submitSearch}>
                <label htmlFor="beachfinder-postcode">UK postcode</label>
                <input
                    id="beachfinder-postcode"
                    name="postcode"
                    autoComplete="postal-code"
                    required
                    maxLength={10}
                    placeholder="e.g. BN1 1AA"
                    value={postcode}
                    disabled={!submitSearch}
                    onChange={(event) => setPostcode?.(event.currentTarget.value)}
                />
                <label htmlFor="beachfinder-radius">Search radius</label>
                <div className="beachfinder__radius">
                    <input
                        id="beachfinder-radius"
                        name="radiusMiles"
                        type="number"
                        min="1"
                        max="100"
                        step="1"
                        required
                        value={radiusMiles}
                        disabled={!submitSearch}
                        onChange={(event) => setRadiusMiles?.(Number(event.currentTarget.value))}
                    />
                    <span>miles</span>
                </div>
                <button type="submit" disabled={!submitSearch || loading || postcode.trim().length === 0 || radiusMiles < 1 || radiusMiles > 100}>
                    {loading ? "Searching…" : "Find beaches"}
                </button>
            </form>
        </>
    );
}
