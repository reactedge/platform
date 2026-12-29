import {config} from "../config";
import cors from "cors";

export const corsOptions = () => cors({
    origin: config.frontendUrl.split(',').map(origin => origin.trim()),
    allowedHeaders: ['Content-Type', 'Accept'],
    methods: ['GET', 'HEAD', 'OPTIONS', 'POST']
});
