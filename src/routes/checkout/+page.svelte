<script>
	import { cart, cartTotal, updateQty, removeFromCart, clearCart } from '$lib/stores/cart.js';

	let step = 'cart'; // cart -> details -> otp -> done
	let form = { name: '', email: '', contact: '', address: '' };
	let otp = '';
	let sendingOtp = false;
	let verifyingOtp = false;
	let placingOrder = false;
	let errorMsg = '';
	let devOtpHint = '';
	let confirmedOrder = null;

	function goToDetails() {
		errorMsg = '';
		step = 'details';
	}

	async function requestOtp() {
		errorMsg = '';
		if (!form.name || !form.email || !form.contact || !form.address) {
			errorMsg = 'Please fill in every field before continuing.';
			return;
		}
		sendingOtp = true;
		try {
			const res = await fetch('/api/send-otp', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: form.email })
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Could not send code.');
			devOtpHint = data.devMode
				? 'SMTP is not configured — check the server console log for your code.'
				: '';
			step = 'otp';
		} catch (err) {
			errorMsg = err.message;
		} finally {
			sendingOtp = false;
		}
	}

	async function verifyOtp() {
		errorMsg = '';
		if (!otp || otp.length < 4) {
			errorMsg = 'Enter the code sent to your email.';
			return;
		}
		verifyingOtp = true;
		try {
			const res = await fetch('/api/verify-otp', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: form.email, otp })
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Verification failed.');
			await confirmOrder();
		} catch (err) {
			errorMsg = err.message;
		} finally {
			verifyingOtp = false;
		}
	}

	async function confirmOrder() {
		placingOrder = true;
		try {
			const res = await fetch('/api/order', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ ...form, items: $cart })
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Could not place order.');
			confirmedOrder = data;
			clearCart();
			step = 'done';
		} catch (err) {
			errorMsg = err.message;
		} finally {
			placingOrder = false;
		}
	}
</script>

<svelte:head>
	<title>Checkout — ML Club Store</title>
</svelte:head>

<div class="progress mono">
	<span class:active={step === 'cart'}>01 cart</span>
	<span class="arrow">→</span>
	<span class:active={step === 'details'}>02 details</span>
	<span class="arrow">→</span>
	<span class:active={step === 'otp'}>03 verify</span>
	<span class="arrow">→</span>
	<span class:active={step === 'done'}>04 confirmed</span>
</div>

{#if step === 'cart'}
	<section class="panel">
		<h2>Your cart</h2>
		{#if $cart.length === 0}
			<p class="empty">Your cart is empty. <a href="/">Browse merch →</a></p>
		{:else}
			<div class="lines">
				{#each $cart as item (item.id)}
					<div class="line">
						<span class="name">{item.name}</span>
						<div class="qty">
							<button class="btn btn-ghost small" on:click={() => updateQty(item.id, item.qty - 1)}>−</button>
							<span class="mono">{item.qty}</span>
							<button class="btn btn-ghost small" on:click={() => updateQty(item.id, item.qty + 1)}>+</button>
						</div>
						<span class="mono">₹{item.price * item.qty}</span>
						<button class="remove" on:click={() => removeFromCart(item.id)}>remove</button>
					</div>
				{/each}
			</div>
			<div class="total mono">
				<span>Total</span>
				<span>₹{$cartTotal}</span>
			</div>
			<button class="btn btn-primary" on:click={goToDetails}>Proceed to details</button>
		{/if}
	</section>
{/if}

{#if step === 'details'}
	<section class="panel">
		<h2>Your details</h2>
		<form on:submit|preventDefault={requestOtp} class="form">
			<label>
				<span class="label mono">name</span>
				<input type="text" bind:value={form.name} placeholder="Ada Lovelace" />
			</label>
			<label>
				<span class="label mono">email</span>
				<input type="email" bind:value={form.email} placeholder="you@example.com" />
			</label>
			<label>
				<span class="label mono">contact</span>
				<input type="tel" bind:value={form.contact} placeholder="+91 98765 43210" />
			</label>
			<label>
				<span class="label mono">address</span>
				<textarea rows="3" bind:value={form.address} placeholder="Hostel / street, city, PIN"></textarea>
			</label>

			{#if errorMsg}<p class="error-text">{errorMsg}</p>{/if}

			<button class="btn btn-primary" type="submit" disabled={sendingOtp}>
				{sendingOtp ? 'Sending code…' : 'Send verification code'}
			</button>
		</form>
	</section>
{/if}

{#if step === 'otp'}
	<section class="panel console">
		<h2>Verify your email</h2>
		<p class="hint">
			A 6-digit code was sent to <strong>{form.email}</strong>. Enter it below to confirm your order.
		</p>
		{#if devOtpHint}<p class="dev-hint mono">{devOtpHint}</p>{/if}

		<form on:submit|preventDefault={verifyOtp} class="form otp-form">
			<input
				class="mono otp-input"
				type="text"
				inputmode="numeric"
				maxlength="6"
				bind:value={otp}
				placeholder="••••••"
			/>
			{#if errorMsg}<p class="error-text">{errorMsg}</p>{/if}
			<button class="btn btn-primary" type="submit" disabled={verifyingOtp || placingOrder}>
				{verifyingOtp || placingOrder ? 'Verifying…' : 'Verify & place order'}
			</button>
			<button class="btn btn-ghost" type="button" on:click={requestOtp} disabled={sendingOtp}>
				Resend code
			</button>
		</form>
	</section>
{/if}

{#if step === 'done'}
	<section class="panel done">
		<p class="eyebrow mono">order.status = "confirmed"</p>
		<h2>You're all set, {form.name.split(' ')[0]}.</h2>
		<p class="hint">
			Order <strong>#{confirmedOrder.orderId}</strong> for
			<strong>₹{confirmedOrder.totalAmount}</strong> has been confirmed and emailed to {form.email}.
		</p>
		<a class="btn btn-primary" href="/">Back to store</a>
	</section>
{/if}

<style>
	.progress {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 0.8rem;
		color: var(--ink-soft);
		margin-bottom: 32px;
	}
	.progress .active {
		color: var(--coral-dark);
		font-weight: 600;
	}
	.arrow {
		opacity: 0.5;
	}

	.panel {
		background: var(--panel);
		border: 2px solid var(--ink);
		border-radius: 10px;
		padding: 28px;
		max-width: 600px;
	}

	.panel h2 {
		margin-bottom: 18px;
	}

	.empty {
		color: var(--ink-soft);
	}
	.empty a {
		color: var(--coral-dark);
		font-weight: 600;
	}

	.lines {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-bottom: 18px;
	}

	.line {
		display: grid;
		grid-template-columns: 1fr auto auto auto;
		align-items: center;
		gap: 14px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--line);
	}

	.qty {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.qty .small {
		padding: 2px 10px;
		font-size: 1rem;
	}

	.remove {
		background: none;
		border: none;
		color: var(--coral-dark);
		font-size: 0.75rem;
		text-decoration: underline;
	}

	.total {
		display: flex;
		justify-content: space-between;
		font-weight: 600;
		font-size: 1.1rem;
		padding: 14px 0;
		border-top: 2px solid var(--ink);
		margin-bottom: 18px;
	}

	.form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.label {
		display: block;
		font-size: 0.75rem;
		color: var(--ink-soft);
		margin-bottom: 4px;
	}

	.hint {
		color: var(--ink-soft);
		margin-bottom: 16px;
		line-height: 1.5;
	}

	.dev-hint {
		background: var(--paper);
		border: 1px dashed var(--ink-soft);
		padding: 10px 12px;
		border-radius: 6px;
		font-size: 0.8rem;
		margin-bottom: 16px;
	}

	.console {
		background: var(--ink);
		color: var(--paper);
		border-color: var(--ink);
	}
	.console .hint {
		color: #c4cbe0;
	}

	.otp-input {
		font-size: 1.5rem;
		letter-spacing: 10px;
		text-align: center;
		background: #232b4d;
		border-color: #3a4372;
		color: white;
	}

	.done {
		text-align: left;
	}
	.eyebrow {
		color: var(--good);
		font-size: 0.8rem;
		margin-bottom: 8px;
	}
</style>
