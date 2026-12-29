import {ActivityContextProvider} from "../activity/Context/ActivityContextProvider.tsx";
import WidgetWrapper from "./WidgetWrapper.tsx";

interface WidgetRootProps {
    contract: unknown;
    bootstrap: unknown;
    runtime: unknown;
    hostElement?: HTMLElement;
}

export function WidgetRoot({
   contract,
   bootstrap,
   runtime,
   hostElement,
}: WidgetRootProps) {
    return (
            <ActivityContextProvider
                {...(hostElement ? { hostElement } : {})}
            >
                <WidgetWrapper contract={contract} bootstrap={bootstrap} runtime={runtime} />
            </ActivityContextProvider>
    );
}