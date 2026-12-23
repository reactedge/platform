import type {Request, Response} from 'express';
import {puzzleForDate, type Puzzle} from '../model/puzzle';
import type {Operation} from '../observability/operation';

type InvalidDate = {error: {code: 'invalid_date'}};

export function puzzleHandler(req: Request, res: Response<Puzzle | InvalidDate>): void {
    const operation = res.locals.routeOperation as Operation;
    const puzzle = puzzleForDate(req.query.date);
    if (!puzzle) {
        operation.complete(400);
        res.status(400).json({error: {code: 'invalid_date'}});
        return;
    }

    operation.succeed();
    res.json(puzzle);
}
