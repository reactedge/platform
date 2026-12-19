export const designPrompts = {
    minimal: {
        label: "Clean and minimal",
        text: "Use a simple sans-serif heading, generous white space and short, left-aligned text. Keep the page calm with a single understated call to action.",
    },
    editorial: {
        label: "Elegant and editorial",
        text: "Give the page a magazine feel with a large serif headline, a fine dividing line and narrow columns of text. Use a confident, thoughtful tone.",
    },
    bold: {
        label: "Bold and energetic",
        text: "Open with an oversized headline in heavy type. Use a strong accent stripe, punchy sentences and a prominent call to action that stands out.",
    },
    warm: {
        label: "Warm and welcoming",
        text: "Centre the introduction inside a softly rounded frame. Use a friendly headline, relaxed spacing and a personal invitation to get in touch.",
    },
    custom: {label: "Start from scratch", text: ""},
};

export type DesignChoice = keyof typeof designPrompts;
export const designChoices = Object.keys(designPrompts) as DesignChoice[];
export const designLimit = 1000;
