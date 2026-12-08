import { Router } from 'express';
import db from './database.js';

const router = Router();

router.get('/:code', async (req, res, next) => {
	try {
		const row = await db.oneOrNone(
			'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
			[req.params.code]
		);

		if (!row) {
			return res.status(404).json({
				error: 'NOT_FOUND',
				message: 'Посилання не знайдено'
			});
		}

		return res.redirect(302, row.original_url);
	} catch (err) {
		next(err);
	}
});

export default router;