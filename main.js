import fs from 'node:fs';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import db from './database.js';
import router from './router.js';
import redirectRouter from './redirect.js';

const PORT = Number(process.env.PORT);

const spec = YAML.parse(
	fs.readFileSync('./openapi.yaml', 'utf8')
);

const app = express();

app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/api/links', router);
app.use('/r', redirectRouter);

app.get('/health', async (req, res) => {
	try {
		await db.one('SELECT 1');
		return res.status(200).json({ status: 'ok' });
	} catch (err) {
		return res.status(503).json({
			error: 'DB_UNAVAILABLE',
			message: `База недоступна: ${err.message}`
		});
	}
});

// Невідомий маршрут
app.use((req, res) => {
	res.status(404).json({
		error: 'NOT_FOUND',
		message: 'Маршрут не знайдено'
	});
});

// Глобальний обробник помилок (в т.ч. кривий JSON)
app.use((err, req, res, next) => {
	if (err.type === 'entity.parse.failed') {
		return res.status(400).json({
			error: 'INVALID_JSON',
			message: 'Некоректний JSON у тілі запиту'
		});
	}
	console.error(err);
	res.status(500).json({
		error: 'INTERNAL_ERROR',
		message: 'Внутрішня помилка сервера'
	});
});

app.listen(PORT, () => {
	console.log(`Server is listening on port ${PORT}, docs: /docs`);
});