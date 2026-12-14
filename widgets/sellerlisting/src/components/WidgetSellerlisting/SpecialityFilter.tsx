import {specialityIcon} from "./specialityIcon.ts";

interface Props {
    titleId: string;
    choices: string[];
    selected: string;
    select: (value: string) => void;
}

export function SpecialityFilter({titleId, choices, selected, select}: Props) {
    return (
        <section className="specialityFilter" role="group" aria-labelledby={titleId}>
            {["", ...choices].map(choice => (
                <button key={choice} type="button" aria-pressed={selected === choice}
                        onClick={() => select(choice)}>
                    <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
                        <path d={specialityIcon(choice)} />
                    </svg>
                    {choice || "All trades"}
                </button>
            ))}
        </section>
    );
}
