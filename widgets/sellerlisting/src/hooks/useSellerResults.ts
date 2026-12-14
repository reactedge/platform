import {useEffect, useState} from "react";
import {resultsSchema, type Seller} from "../domain/results.ts";

export function useSellerResults() {
    const [results, setResults] = useState<Seller[] | null>(null);
    const [selected, select] = useState("");

    useEffect(() => {
        function receive(event: Event) {
            if (!(event instanceof CustomEvent)) return;
            const parsed = resultsSchema.safeParse(event.detail);
            if (!parsed.success) return;

            setResults(parsed.data.sellers);
            select("");
        }

        window.addEventListener("reactedge:seller-results", receive);
        window.dispatchEvent(new CustomEvent("reactedge:request-seller-results"));
        return () => window.removeEventListener("reactedge:seller-results", receive);
    }, []);

    const sellers = results ?? [];
    const choices = [...new Set(sellers.flatMap(row => row.specialities))].sort((a, b) => a.localeCompare(b));
    const visible = selected ? sellers.filter(row => row.specialities.includes(selected)) : sellers;
    return {waiting: results === null, visible, choices, selected, select};
}
