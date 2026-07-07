<script>
	import { products } from '$lib/products.js';
	import { addToCart } from '$lib/stores/cart.js';

	let justAdded = null;

	function handleAdd(product) {
		addToCart(product);
		justAdded = product.id;
		setTimeout(() => {
			if (justAdded === product.id) justAdded = null;
		}, 1200);
	}
</script>

<svelte:head>
	<title>ML Club Store</title>
</svelte:head>

<section class="hero">
	<p class="eyebrow mono">// merch_catalog.load()</p>
	<h1>Wear your loss curve with pride.</h1>
	<p class="sub">
		Official gear for the ML Club — printed, stitched, and shipped by people who also forgot to
		normalize their data at least once.
	</p>
</section>

<section class="grid">
	{#each products as product (product.id)}
		<article class="card">
			<div class="thumb">
				<img src={product.image} alt={product.name} loading="lazy" />
				<span class="stock-tag mono">stock: {product.stock}</span>
			</div>
			<div class="body">
				<h3>{product.name}</h3>
				<p class="desc">{product.description}</p>
				<div class="row">
					<span class="price mono">₹{product.price}</span>
					<button
						class="btn btn-primary"
						on:click={() => handleAdd(product)}
					>
						{justAdded === product.id ? 'Added ✓' : 'Add to cart'}
					</button>
				</div>
			</div>
		</article>
	{/each}
</section>

<style>
	.hero {
		max-width: 620px;
		margin-bottom: 48px;
	}

	.eyebrow {
		color: var(--coral-dark);
		font-size: 0.85rem;
		margin: 0 0 10px;
	}

	.hero h1 {
		font-size: clamp(2rem, 4vw, 2.75rem);
		line-height: 1.1;
	}

	.sub {
		color: var(--ink-soft);
		font-size: 1.05rem;
		margin-top: 14px;
		line-height: 1.5;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 24px;
	}

	.card {
		background: var(--panel);
		border: 2px solid var(--ink);
		border-radius: 10px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.thumb {
		position: relative;
		aspect-ratio: 4 / 3;
		background: var(--paper);
	}

	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.stock-tag {
		position: absolute;
		bottom: 8px;
		left: 8px;
		background: var(--ink);
		color: var(--paper);
		font-size: 0.7rem;
		padding: 3px 8px;
		border-radius: 4px;
	}

	.body {
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex: 1;
	}

	.body h3 {
		font-size: 1.05rem;
	}

	.desc {
		color: var(--ink-soft);
		font-size: 0.88rem;
		line-height: 1.4;
		flex: 1;
		margin: 0;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 6px;
	}

	.price {
		font-size: 1.1rem;
		font-weight: 600;
	}
</style>
