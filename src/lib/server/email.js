import nodemailer from 'nodemailer';

let transporter;

function getTransporter() {
	if (!transporter) {
		transporter = nodemailer.createTransport({
			host: process.env.SMTP_HOST,
			port: Number(process.env.SMTP_PORT || 587),
			secure: Number(process.env.SMTP_PORT) === 465,
			auth: {
				user: process.env.SMTP_USER,
				pass: process.env.SMTP_PASS
			}
		});
	}
	return transporter;
}

export function generateOtp() {
	return String(Math.floor(100000 + Math.random() * 900000)); // 6 digits
}

export async function sendOtpEmail(toEmail, otpCode) {
	const minutes = process.env.OTP_EXPIRY_MINUTES || 10;

	// If SMTP isn't configured yet (local dev), just log the code instead of failing.
	if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
		console.log(`[DEV MODE] OTP for ${toEmail}: ${otpCode}`);
		return { devMode: true };
	}

	const mailer = getTransporter();
	await mailer.sendMail({
		from: process.env.SMTP_FROM || process.env.SMTP_USER,
		to: toEmail,
		subject: 'Your ML Club Store verification code',
		text: `Your verification code is ${otpCode}. It expires in ${minutes} minutes.`,
		html: `
			<div style="font-family: monospace; padding: 24px; background:#F3F6FB; color:#1C2541;">
				<h2 style="margin:0 0 8px;">ML Club Store</h2>
				<p>Your verification code is:</p>
				<p style="font-size: 32px; font-weight: bold; letter-spacing: 6px;">${otpCode}</p>
				<p style="color:#5a6478;">This code expires in ${minutes} minutes. If you didn't request this, ignore this email.</p>
			</div>
		`
	});

	return { devMode: false };
}
