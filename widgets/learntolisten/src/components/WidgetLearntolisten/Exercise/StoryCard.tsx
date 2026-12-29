import {stories, type Story} from "../../../stories.ts";
import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

type Props = {story: Story; index: number; nextStory: () => void};

export function StoryCard({story, index, nextStory}: Props) {
    const {t} = useTranslationState();
    return (
        <article className="story" aria-live="polite">
            <header>
                <small>{t("Histoire")} {index + 1} / {stories.length}</small>
                <button type="button" onClick={nextStory}>
                    <span aria-hidden="true">↻</span>
                    {t("Autre histoire")}
                </button>
            </header>
            <h3>{story.title}</h3>
            <blockquote>{story.lines.join("\n")}</blockquote>
        </article>
    );
}
