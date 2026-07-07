import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

function loadInitial() {
	if (!browser) return [];
	try {
		return JSON.parse(sessionStorage.getItem('mlclub_cart') || '[]');
	} catch {
		return [];
	}
}

export const cart = writable(loadInitial());

if (browser) {
	cart.subscribe((value) => {
		sessionStorage.setItem('mlclub_cart', JSON.stringify(value));
	});
}

export function addToCart(product) {
	cart.update((items) => {
		const existing = items.find((i) => i.id === product.id);
		if (existing) {
			return items.map((i) =>
				i.id === product.id ? { ...i, qty: i.qty + 1 } : i
			);
		}
		return [...items, { id: product.id, name: product.name, price: product.price, qty: 1 }];
	});
}

export function updateQty(id, qty) {
	cart.update((items) => {
		if (qty <= 0) return items.filter((i) => i.id !== id);
		return items.map((i) => (i.id === id ? { ...i, qty } : i));
	});
}

export function removeFromCart(id) {
	cart.update((items) => items.filter((i) => i.id !== id));
}

export function clearCart() {
	cart.set([]);
}

export const cartTotal = derived(cart, ($cart) =>
	$cart.reduce((sum, i) => sum + i.price * i.qty, 0)
);

export const cartCount = derived(cart, ($cart) => $cart.reduce((sum, i) => sum + i.qty, 0));
