import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = process.env.DATABASE_PATH || './data/store.db';

// Make sure the folder for the database file exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
	CREATE TABLE IF NOT EXISTS customers (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		email TEXT NOT NULL,
		contact TEXT NOT NULL,
		address TEXT NOT NULL,
		created_at TEXT NOT NULL DEFAULT (datetime('now'))
	);

	CREATE TABLE IF NOT EXISTS otp_verifications (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		email TEXT NOT NULL,
		otp_code TEXT NOT NULL,
		verified INTEGER NOT NULL DEFAULT 0,
		expires_at TEXT NOT NULL,
		created_at TEXT NOT NULL DEFAULT (datetime('now'))
	);

	CREATE TABLE IF NOT EXISTS orders (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		customer_id INTEGER NOT NULL REFERENCES customers(id),
		items_json TEXT NOT NULL,
		total_amount REAL NOT NULL,
		verification_status TEXT NOT NULL DEFAULT 'pending', -- pending | verified | failed
		order_status TEXT NOT NULL DEFAULT 'confirmed',       -- confirmed | cancelled
		created_at TEXT NOT NULL DEFAULT (datetime('now'))
	);
`);

export function createCustomer({ name, email, contact, address }) {
	const stmt = db.prepare(
		`INSERT INTO customers (name, email, contact, address) VALUES (?, ?, ?, ?)`
	);
	const info = stmt.run(name, email, contact, address);
	return Number(info.lastInsertRowid);
}

export function saveOtp(email, otpCode, expiresAt) {
	// Invalidate any previous outstanding codes for this email
	db.prepare(`DELETE FROM otp_verifications WHERE email = ? AND verified = 0`).run(email);
	db.prepare(
		`INSERT INTO otp_verifications (email, otp_code, expires_at) VALUES (?, ?, ?)`
	).run(email, otpCode, expiresAt);
}

export function getLatestOtp(email) {
	return db
		.prepare(`SELECT * FROM otp_verifications WHERE email = ? ORDER BY id DESC LIMIT 1`)
		.get(email);
}

export function markOtpVerified(email) {
	db.prepare(
		`UPDATE otp_verifications SET verified = 1 WHERE email = ? AND verified = 0`
	).run(email);
}

export function createOrder({ customerId, items, totalAmount, verificationStatus }) {
	const stmt = db.prepare(
		`INSERT INTO orders (customer_id, items_json, total_amount, verification_status)
		 VALUES (?, ?, ?, ?)`
	);
	const info = stmt.run(customerId, JSON.stringify(items), totalAmount, verificationStatus);
	return Number(info.lastInsertRowid);
}

export function getOrder(orderId) {
	const order = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId);
	if (!order) return null;
	const customer = db.prepare(`SELECT * FROM customers WHERE id = ?`).get(order.customer_id);
	return { ...order, items: JSON.parse(order.items_json), customer };
}
