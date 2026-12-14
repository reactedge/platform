interface Props {
    choices: string[];
    selected: string;
    select: (value: string) => void;
}

export function SpecialityFilter({choices, selected, select}: Props) {
    return (
        <label className="specialityFilter">
            Filter by speciality
            <select value={selected} onChange={event => select(event.target.value)}>
                <option value="">All specialities</option>
                {choices.map(choice => <option key={choice}>{choice}</option>)}
            </select>
        </label>
    );
}
