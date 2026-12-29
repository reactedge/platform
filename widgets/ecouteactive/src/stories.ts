export interface Story {
    title: string;
    lines: readonly [string, string, string, string];
    choices: readonly [string, string, string];
}

export const stories: readonly Story[] = [
    {
        title: "Le planning de Camille",
        lines: [
            "J’aime mon travail à la librairie, même le samedi.",
            "Mais je découvre mes horaires la veille au soir.",
            "Hier, j’ai encore dû appeler ma sœur en urgence pour garder ma fille.",
            "Je ne sais jamais comment organiser ma semaine."
        ],
        choices: [
            "Camille aimerait ne plus travailler le samedi.",
            "Les horaires imprévisibles compliquent la garde de sa fille.",
            "Sa sœur refuse de l’aider à garder sa fille."
        ]
    },
    {
        title: "Les réunions de Malik",
        lines: [
            "Chaque lundi, je prépare des idées pour la réunion.",
            "Dès que je prends la parole, un collègue finit mes phrases.",
            "Ce matin, on est passé au point suivant sans m’écouter.",
            "Je me demande à quoi bon préparer la prochaine réunion."
        ],
        choices: [
            "Malik se décourage car il n’arrive pas à faire entendre ses idées.",
            "Malik manque de temps pour préparer les réunions.",
            "Les réunions durent trop longtemps."
        ]
    },
    {
        title: "Le déménagement de Léa",
        lines: [
            "Mon nouvel appartement est lumineux et tout près du bureau.",
            "Avant, mes amis passaient souvent à l’improviste.",
            "Maintenant, il faut prévoir une heure de train pour se voir.",
            "Certains dimanches, je ne parle à personne."
        ],
        choices: [
            "Léa trouve son trajet jusqu’au bureau trop long.",
            "Ses amis viennent sans prévenir.",
            "Léa souffre de la distance qui la sépare de ses amis."
        ]
    },
    {
        title: "Le cours de Jules",
        lines: [
            "J’ai enfin osé m’inscrire à un cours de dessin.",
            "Quand je dessine seul, je ne vois pas le temps passer.",
            "En classe, je compare chaque trait aux croquis des autres.",
            "Je finis par tout gommer avant de montrer ma feuille."
        ],
        choices: [
            "Jules n’a plus envie de dessiner seul.",
            "Jules doute de son travail quand il se compare aux autres.",
            "Les autres élèves critiquent ses dessins."
        ]
    }
];
