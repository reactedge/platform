import type { ResolvedWidgetConfig } from "../../bootstrap/config/Config.ts";

type Structured = ResolvedWidgetConfig["data"]["structured"];
type FieldKey = Structured["fields"][number]["key"];

type Props = {
    fields: Structured["fields"];
    content: Record<string, string | undefined>;
    change: (key: FieldKey, value: string) => void;
};

const limits = { name: 200, title: 200, description: 2000, inLanguage: 64, url: 2048, logo: 2048, image: 2048, email: 254 };

export function IdentityFields({ fields, content, change }: Props) {
    return (
        <>
            {fields.map(({ key, label, type }) => {
                const Control = type === "textarea" ? "textarea" : "input";
                return (
                    <label key={key}>
                        {label}
                        <Control name={key} value={content[key] ?? ""} maxLength={limits[key]}
                            required={key !== "logo" && key !== "image"} onChange={event => change(key, event.target.value)} />
                    </label>
                );
            })}
        </>
    );
}
