import {useRef, useState} from "react";
import {initial, type Brief} from "../domain/quote";

export const steps = ["Your project", "Colour palette", "Features & access", "Review your quote"];

export function useBrief() {
    const dialog = useRef<HTMLDialogElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const [step, setStep] = useState(0);
    const [brief, setBrief] = useState(initial);
    function update(change: Partial<Brief>) {
        setBrief(previous => ({...previous, ...change}));
    }
    function navigate(next: number) {
        setStep(next);
        dialog.current?.scrollTo(0, 0);
        heading.current?.focus();
    }
    return {dialog, heading, step, brief, update, navigate};
}

export type QuestionProps = {brief: Brief; update: (change: Partial<Brief>) => void};
