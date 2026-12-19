import type {RefObject} from "react";
import {steps} from "../../hooks/useBrief";

type Props = {heading: RefObject<HTMLHeadingElement | null>; step: number; project: boolean; close: () => void};

export function Step({heading, step, project, close}: Props) {
    return (
        <header className="step">
            <span>{project ? "Website quote" : `Website quote · ${step + 1} of ${steps.length}`}</span>
            <button className="quiet" type="button" onClick={close}>Close</button>
            <h2 ref={heading} tabIndex={-1} aria-live="polite">{project ? "Project status" : steps[step]}</h2>
            {!project && <progress value={step + 1} max={steps.length} aria-label="Quote progress" />}
        </header>
    );
}
