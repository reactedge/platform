import type {RequestHandler} from 'express';
import {config} from '../config';
import {evaluate} from '../model/evaluate';
import {exerciseSchema} from '../model/exercise';

export function evaluateHandler(request = fetch): RequestHandler {
    return async (req, res) => {
        const input = exerciseSchema.safeParse(req.body);
        if (!input.success) {
            res.status(422).json({error: 'Exercice invalide.'});
            return;
        }
        if (!config.openai.apiKey) {
            res.status(503).json({error: 'Évaluation indisponible.'});
            return;
        }
        try {
            res.json(await evaluate(input.data, request));
        } catch {
            res.status(502).json({error: 'Évaluation impossible. Réessayez.'});
        }
    };
}
