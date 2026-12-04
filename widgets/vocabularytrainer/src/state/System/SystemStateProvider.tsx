import type { ReactNode } from 'react';
import { LocalSystemStateContext } from './SystemState.tsx';
import type { WidgetConfig } from '../../bootstrap/config/Config.ts';

type Props = {
    children: ReactNode;
    config: WidgetConfig;
};

export function SystemStateProvider({ children, config }: Props) {
    const value = {
        vocabularyApiBaseUrl: config.integrations.vocabularytrainerApi.baseUrl,
    };

    return (
        <LocalSystemStateContext.Provider value={value}>
            {children}
        </LocalSystemStateContext.Provider>
    );
}
