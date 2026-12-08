import { Router } from 'express';
import db from './database.js';
import {
	formatlink,
	isValidUrl,
	isValidAlias,
	generateCode,
	isUniqueViolation
} from './valid.js';

const router = Router();

const notFound = (res) => 
	res.status(404).json({ error: 'NOT_FOUND', message: 'Посилання не знайдено' });

const insertLink = (code, url) =>
	db.one(
		'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *',
		[code, url]
	);

router.post('/', async (req, res, next) => {
	const { original_url, alias } = req.body;

	if (!isValidUrl(original_url)) {
		return res.status(400).json({
			error: 'INVALID_URL',
			message: 'Невалідний URL (потрібен http або https)'
		});
	}

	try {
		let row;

		if (alias !== undefined && alias !== null && alias !== '') {
			if (!isValidAlias(alias)) {
				return res.status(400).json({
					error: 'INVALID_ALIAS',
					message: 'Alias має містити 3–32 символи: літери, цифри, "_" або "-"'
				});
			}

			try {
				row = await insertLink(alias, original_url);
			} catch (err) {
				if (isUniqueViolation(err)) {
					return res.status(409).json({
						error: 'ALIAS_TAKEN',
						message: 'Такий alias уже зайнятий'
					});
				}
				throw err;
			}
		} else {
			for (let attempt = 0; ; attempt++) {
				try {
					row = await insertLink(generateCode(), original_url);
					break;
				} catch (err) {
					if (!isUniqueViolation(err) || attempt >= 5) throw err;
				}
			}
		}

		return res
			.status(201)
			.location(`/api/links/${row.code}`)
			.json(formatlink(row, req));
	} catch (err) {
		next(err);
	}
});

router.get('/', async (req, res, next) => {
	try {
		const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC');
		return res.json(rows.map((row) => formatlink(row, req)));
	} catch (err) {
		next(err);
	}
});


router.get('/:code', async (req, res, next) => {
	try {
		const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
		if (!row) return notFound(res);
		return res.json(formatlink(row, req));
	} catch (err) {
		next(err);
	}
});


router.patch('/:code', async (req, res, next) => {
	const { original_url } = req.body;

	if (!isValidUrl(original_url)) {
		return res.status(400).json({
			error: 'INVALID_URL',
			message: 'Невалідний URL (потрібен http або https)'
		});
	}

	try {
		const row = await db.oneOrNone(
			'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING *',
			[original_url, req.params.code]
		);
		if (!row) return notFound(res);
		return res.json(formatlink(row, req));
	} catch (err) {
		next(err);
	}
});

router.delete('/:code', async (req, res, next) => {
	try {
		const result = await db.result('DELETE FROM links WHERE code = $1', [req.params.code]);
		if (result.rowCount === 0) return notFound(res);
		return res.status(204).end();
	} catch (err) {
		next(err);
	}
});

export default router;