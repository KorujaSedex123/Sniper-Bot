// logger.js
import winston from 'winston';

const { combine, timestamp, printf, colorize } = winston.format;

// Define o formato do log
const logFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} ${level}: ${message}`;
});

const logger = winston.createLogger({
  level: 'info', // Nível mínimo para logar
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  transports: [
    // Salva logs de erro em um arquivo
    new winston.transports.File({ 
        filename: 'sniper-errors.log', 
        level: 'error' 
    }),
    // Salva todos os logs em outro arquivo
    new winston.transports.File({ filename: 'sniper-combined.log' }),
    // Mostra no console também
    new winston.transports.Console({
      format: combine(
        colorize(),
        logFormat
      )
    })
  ],
});

export default logger;