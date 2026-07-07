import { json } from '@sveltejs/kit';
import { generateOtp, sendOtpEmail } from '$lib/server/email.js';
import { saveOtp } from '$lib/server/db.js';

export async function POST({ request }) {
	const { email } = await request.json();

	if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
		return json({ error: 'A valid email address is required.' }, { status: 400 });
	}

	const otpCode = generateOtp();
	const minutes = Number(process.env.OTP_EXPIRY_MINUTES || 10);
	const expiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();

	saveOtp(email, otpCode, expiresAt);

	try {
		const result = await sendOtpEmail(email, otpCode);
		return json({ success: true, devMode: result.devMode || false });
	} catch (err) {
		console.error('Failed to send OTP email', err);
		return json({ error: 'Could not send verification email. Try again.' }, { status: 500 });
	}
}
