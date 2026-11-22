import pino from "pino";

export const logger = pino({
    formatters: {
        level(label) {
            return { level: label };
        }
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    transport: {
        target: "pino/file",
        options: { destination: "logs/app.log", mkdir: true }
    }
})