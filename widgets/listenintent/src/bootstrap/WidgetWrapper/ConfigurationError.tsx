import {useTranslationState} from "../../state/Translation/useTranslationState.ts";

export function ConfigurationError() {
    const {t} = useTranslationState();
    return <p role="alert">{t("Configuration invalide. Vérifiez le contrat et le service listenintentApi.")}</p>;
}
