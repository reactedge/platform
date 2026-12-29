import {type ReactNode, useEffect, useMemo} from "react";
import {WIDGET_ID} from "../../bootstrap/config/Config.ts";
import {LocalInstanceStateContext} from "./ActivityContext.tsx";
import {WidgetActivity} from "@reactedge/framework/activity";

interface InstanceStateProviderProps {
    children: ReactNode;
    hostElement?: HTMLElement;
}

const LocalStateProvider = LocalInstanceStateContext.Provider;

export const ActivityContextProvider: React.FC<InstanceStateProviderProps> = ({
         children,
         hostElement
     }) => {

    const instance = (hostElement ?? document.documentElement).dataset.instance;
    const activity = useMemo(() => new WidgetActivity(WIDGET_ID, instance), [instance]);

    useEffect(() => {
        if (!hostElement) return;
        function recordVisibility(event: Event) {
            if (event.target === hostElement) activity.log("visibility", event.type);
        }

        hostElement.addEventListener("game-seen", recordVisibility);
        hostElement.addEventListener("game-hidden", recordVisibility);
        return () => {
            hostElement.removeEventListener("game-seen", recordVisibility);
            hostElement.removeEventListener("game-hidden", recordVisibility);
        };
    }, [activity, hostElement]);

    return (
        <LocalStateProvider value={activity}>
            {children}
        </LocalStateProvider>
    );
};
