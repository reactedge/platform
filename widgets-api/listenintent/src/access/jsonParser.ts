import express, {type Application, type ErrorRequestHandler} from 'express';

const handleParseError: ErrorRequestHandler = (error, _request, response, next) => {
    if (error.status >= 400 && error.status < 500) {
        response.status(error.status).json({error: 'Requête invalide.'});
        return;
    }
    next(error);
};

export function setupJsonBodyParse(app: Application) {
    app.use(express.json({limit: '16kb'}));
    app.use(handleParseError);
}
