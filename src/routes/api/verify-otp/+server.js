import { json } from '@sveltejs/kit';
import { getLatestOtp, markOtpVerified } from '$lib/server/db.js';

export async function POST({ request }) {
	const { email, otp } = await request.json();

	if (!email || !otp) {
		return json({ error: 'Email and code are required.' }, { status: 400 });
	}

	const record = getLatestOtp(email);

	if (!record) {
		return json({ error: 'No verification code found. Request a new one.' }, { status: 400 });
	}
	if (record.verified) {
		return json({ error: 'This code was already used. Request a new one.' }, { status: 400 });
	}
	if (new Date(record.expires_at).getTime() < Date.now()) {
		return json({ error: 'This code has expired. Request a new one.' }, { status: 400 });
	}
	if (record.otp_code !== String(otp).trim()) {
		return json({ error: 'Incorrect code. Please try again.' }, { status: 400 });
	}

	markOtpVerified(email);
	return json({ success: true });
}
