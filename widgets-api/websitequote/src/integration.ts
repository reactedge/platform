import {featureLabels} from "../../../widgets/websitequote/src/bootstrap/config/ConfigSchema";
import type {Brief} from "./model";

const integrationTemplate = `Replace the corresponding static sections with the selected ReactEdge widgets.

For each widget, extract the existing content into a ReactEdge contract. Install and integrate its ReactEdge npm package, then replace the static section with the ReactEdge component.

Preserve the content, visual identity and layout on desktop and mobile. Follow the ReactEdge integration skill.`;

export function widgetPrompt(extras: Brief["extras"]) {
    if (!extras.length) return "Keep the site static. No ReactEdge widgets selected.";
    const selected = extras.map(id => featureLabels[id]).join(", ");
    return `Selected widgets: ${selected}.\n\n${integrationTemplate}`;
}
