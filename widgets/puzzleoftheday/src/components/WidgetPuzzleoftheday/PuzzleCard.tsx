import type {WidgetConfig} from "../../bootstrap/config/Config.ts";
import {DAY_MS} from "../../domain/daily.ts";
import {useLocalDay} from "../../hooks/useLocalDay.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";
import {ParisSkyline} from "../ParisSkyline.tsx";
import {DailyPuzzle} from "./DailyPuzzle.tsx";

export function PuzzleCard({config}: {config: WidgetConfig}) {
    const {t} = useTranslationState();
    const day = useLocalDay();
    const date = day === null ? null : new Date(day * DAY_MS);
    const dateKey = date?.toISOString().slice(0, 10);
    const baseUrl = config.integrations?.puzzleofthedayApi.baseUrl;
    const title = t(config.data.title);
    return (
        <article className="puzzle" aria-label={title}>
            <header className="puzzle-header">
                <p className="puzzle-kicker">{t("French word scramble")}</p>
                <h2>{title}</h2>
                {date && (
                    <time dateTime={dateKey}>
                        {date.toLocaleDateString(undefined, {dateStyle: "long", timeZone: "UTC"})}
                    </time>
                )}
                <ParisSkyline />
            </header>
            <DailyPuzzle key={`${dateKey}:${baseUrl}`} baseUrl={baseUrl} date={dateKey} day={day} />
        </article>
    );
}
