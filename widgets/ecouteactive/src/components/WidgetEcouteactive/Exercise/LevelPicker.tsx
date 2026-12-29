import {type Level, levels} from "../../../services/evaluate.ts";
import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

type Props = {level: Level; changeLevel: (value: Level) => void};

export function LevelPicker({level, changeLevel}: Props) {
    const {t} = useTranslationState();
    return (
        <fieldset className="levels" aria-label={t("Niveau")}>
            {(Object.keys(levels) as Level[]).map(value => (
                <label key={value}>
                    <input type="radio" name="level" checked={level === value} onChange={() => changeLevel(value)} value={value} />
                    {t(levels[value])}
                </label>
            ))}
        </fieldset>
    );
}
