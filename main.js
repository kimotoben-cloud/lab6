import express from 'express';
import db from './database.js';
import router from './router.js';
import redirectRouter from './redirect.js';

const PORT = Number(process.env.PORT);

const app = express();

app.use(express.json());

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


app.use((req, res) => {
	res.status(404).json({
		error: 'NOT_FOUND',
		message: 'Маршрут не знайдено'
	});
});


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
	console.log(`Server is listening on port ${PORT}`);
});