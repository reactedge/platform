import {useRef, useState} from "react";
import {designChoices, designPrompts, type DesignChoice} from "../domain/design";
import type {QuestionProps} from "./useBrief";

export function useDesign({brief, update}: QuestionProps) {
    const drafts = useRef<Partial<Record<DesignChoice, string>>>({});
    const [choice, setChoice] = useState<DesignChoice>(() =>
        designChoices.find(key => designPrompts[key].text === brief.designPrompt) ?? "custom"
    );

    function choose(next: DesignChoice) {
        drafts.current[choice] = brief.designPrompt;
        setChoice(next);
        update({designPrompt: drafts.current[next] ?? designPrompts[next].text});
    }

    return {choice, choose};
}
