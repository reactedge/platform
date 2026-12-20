import { parseConfig } from "../config/ConfigSchema.ts";
import { SearchForm } from "../../components/SearchForm.tsx";

export function WidgetView({ contract }: { readonly contract: unknown }) {
    const { data } = parseConfig(contract);
    return (
        <section className="beachfinder" aria-labelledby="beachfinder-title">
            <SearchForm data={data} />
        </section>
    );
}
