<script>
	import '../app.css';
	import { cartCount } from '$lib/stores/cart.js';
</script>

<div class="shell">
	<header class="topbar">
		<a href="/" class="brand">
			<span class="brand-mark mono">[ ML ]</span>
			<span>ML Club Store</span>
		</a>
		<a href="/checkout" class="cart-link">
			<span class="mono">CART</span>
			<span class="cart-badge">{$cartCount}</span>
		</a>
	</header>

	<main>
		<slot />
	</main>

	<footer class="footer mono">
		<span>ml-club // dataset: merch_v1 // status: shipping</span>
	</footer>
</div>

<style>
	.shell {
		max-width: 1100px;
		margin: 0 auto;
		padding: 0 24px;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24px 0;
		border-bottom: 2px solid var(--line);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		text-decoration: none;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.25rem;
		color: var(--ink);
	}

	.brand-mark {
		background: var(--ink);
		color: var(--paper);
		padding: 3px 8px;
		border-radius: 4px;
		font-size: 0.85rem;
	}

	.cart-link {
		display: flex;
		align-items: center;
		gap: 8px;
		text-decoration: none;
		color: var(--ink);
		font-weight: 600;
		border: 2px solid var(--ink);
		border-radius: 6px;
		padding: 8px 14px;
	}

	.cart-badge {
		background: var(--coral);
		color: white;
		border-radius: 999px;
		font-size: 0.75rem;
		min-width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--font-mono);
	}

	main {
		flex: 1;
		padding: 40px 0 60px;
	}

	.footer {
		padding: 20px 0;
		border-top: 2px solid var(--line);
		color: var(--ink-soft);
		font-size: 0.8rem;
	}
</style>
