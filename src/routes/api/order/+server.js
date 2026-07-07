import { json } from '@sveltejs/kit';
import { createCustomer, createOrder, getLatestOtp } from '$lib/server/db.js';

export async function POST({ request }) {
	const { name, email, contact, address, items } = await request.json();

	if (!name || !email || !contact || !address) {
		return json({ error: 'All customer details are required.' }, { status: 400 });
	}
	if (!Array.isArray(items) || items.length === 0) {
		return json({ error: 'Your cart is empty.' }, { status: 400 });
	}

	// Re-check that this email was actually OTP-verified before confirming the order.
	const otpRecord = getLatestOtp(email);
	if (!otpRecord || !otpRecord.verified) {
		return json({ error: 'Please verify your email with the OTP before checking out.' }, { status: 403 });
	}

	const totalAmount = items.reduce((sum, i) => sum + i.price * i.qty, 0);

	const customerId = createCustomer({ name, email, contact, address });
	const orderId = createOrder({
		customerId,
		items,
		totalAmount,
		verificationStatus: 'verified'
	});

	return json({ success: true, orderId, totalAmount });
}
