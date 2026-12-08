import crypto from 'node:crypto';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;

export function formatlink(row, req) {
	const baseUrl = process.env.BASE_URL
	return {
		code: row.code,
		original_url: row.original_url,
		short_url: `${baseUrl}/r/${row.code}`,
		clicks: row.clicks,
		created_at: row.created_at
	};
}

export function isValidUrl(value) {
	if (typeof value !== 'string' || !value.trim()) return false;
	try {
		const u = new URL(value);
		return u.protocol === 'http:' || u.protocol === 'https:';
	} catch {
		return false;
	}
}

export function isValidAlias(value) {
	return typeof value === 'string' && ALIAS_RE.test(value);
}

export function generateCode(len = 6) {
	let s = '';
	for (const b of crypto.randomBytes(len)) {
		s += ALPHABET[b % ALPHABET.length];
	}
	return s;
}

// Помилка унікальності в Postgres (code уже існує)
export function isUniqueViolation(err) {
	return err?.code === '23505';
}