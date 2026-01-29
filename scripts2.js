// Interactions pour index2.html (page de détails du produit)
document.addEventListener('DOMContentLoaded', () => {
	// --- Jeu de données produits (pour la page de détails)
	const products = [
		{ id: 1, name: 'T-shirt Basic', description: 'T-shirt en coton bio, coupe regular, confortable au quotidien.', price: 19.99, stock: 12, category: 'tshirt', image: 'https://picsum.photos/seed/tshirt/600/400', slug: 't-shirt-basic' },
		{ id: 2, name: 'Hoodie Oversize', description: 'Hoodie épais, coupe oversize, style street et confortable.', price: 49.99, stock: 7, category: 'hoodie', image: 'https://picsum.photos/seed/hoodie/600/400', slug: 'hoodie-oversize' },
		{ id: 3, name: 'Jeans Regular', description: 'Jean coupe droite, denim robuste et intemporel.', price: 59.99, stock: 4, category: 'jeans', image: 'https://picsum.photos/seed/jeans/600/400', slug: 'jeans-regular' },
		{ id: 4, name: 'Veste légère', description: 'Veste mi-saison, légère et élégante.', price: 79.99, stock: 9, category: 'veste', image: 'https://picsum.photos/seed/veste/600/400', slug: 'veste-legere' },
		{ id: 5, name: 'Casquette Minimal', description: 'Casquette sobre, logo discret, ajustable.', price: 14.99, stock: 20, category: 'accessoire', image: 'https://picsum.photos/seed/casquette/600/400', slug: 'casquette-minimal' },
		{ id: 6, name: 'Sweat Zip', description: 'Sweat zippé, intérieur molletonné, parfait en layering.', price: 54.99, stock: 6, category: 'sweat', image: 'https://picsum.photos/seed/sweat/600/400', slug: 'sweat-zip' }
	];

	const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

	function getSelectedProduct() {
		const params = new URLSearchParams(window.location.search);
		const idParam = parseInt(params.get('id') || '', 10);
		const slug = (params.get('slug') || '').trim();
		let p = products.find((x) => x.id === idParam) || products.find((x) => x.slug === slug);
		if (!p) {
			try {
				const raw = localStorage.getItem('selectedProduct');
				if (raw) {
					const saved = JSON.parse(raw);
					p = products.find((x) => x.id === saved.id) || saved;
				}
			} catch { }
		}
		return p || products[0];
	}

	function renderProduct(p) {
		// Textes
		const titleEl = document.querySelector('.info .title');
		if (titleEl) titleEl.textContent = p.name;
		const breadcrumbCurrent = document.querySelector('.breadcrumb__current');
		if (breadcrumbCurrent) breadcrumbCurrent.textContent = p.name;

		// Prix et stock
		const priceEl = document.querySelector('.price__value');
		if (priceEl) priceEl.textContent = fmt.format(p.price);
		const stockText = document.querySelector('.stock span:last-child');
		if (stockText) stockText.innerHTML = `<strong>En stock</strong> — ${p.stock} pièces`;

		// Image principale de la galerie
		const mainImg = document.querySelector('.gallery__main img');
		if (mainImg) {
			const large = p.image.replace(/\/(\d{2,4})\/(\d{2,4})$/, '/900/700');
			mainImg.src = large;
			mainImg.alt = p.name;
		}

		// Miniatures (utiliser la même graine à une taille plus petite)
		document.querySelectorAll('.gallery__thumbs .thumb img').forEach((img) => {
			const small = p.image.replace(/\/(\d{2,4})\/(\d{2,4})$/, '/160/120');
			img.src = small;
			img.alt = '';
		});

		// Panneau de détails (simple)
		const panel = document.querySelector('.details .panel');
		if (panel) {
			panel.innerHTML = `<p>${p.description}</p>`;
		}
	}

	// Rendu initial
	const selected = getSelectedProduct();
	renderProduct(selected);
	// Quantité +/-
	const qtyValue = document.querySelector('.qty__value');
	document.querySelectorAll('.qty__btn').forEach((btn) => {
		btn.addEventListener('click', () => {
			const inc = btn.textContent.trim() === '+';
			let v = parseInt(qtyValue?.textContent || '1', 10) || 1;
			v = inc ? v + 1 : Math.max(1, v - 1);
			if (qtyValue) qtyValue.textContent = String(v);
		});
	});

	// Bascules de variantes
	document.querySelectorAll('.segmented').forEach((group) => {
		group.addEventListener('click', (e) => {
			const seg = e.target.closest('.seg');
			if (!seg) return;
			group.querySelectorAll('.seg').forEach((s) => s.classList.remove('is-active'));
			seg.classList.add('is-active');
		});
	});

	document.querySelectorAll('.colors').forEach((group) => {
		group.addEventListener('click', (e) => {
			const color = e.target.closest('.color');
			if (!color) return;
			group.querySelectorAll('.color').forEach((c) => c.classList.remove('is-active'));
			color.classList.add('is-active');
		});
	});

	// Changement de miniatures de la galerie
	const mainImg = document.querySelector('.gallery__main img');
	document.querySelectorAll('.gallery__thumbs .thumb').forEach((thumb) => {
		thumb.addEventListener('click', () => {
			document
				.querySelectorAll('.gallery__thumbs .thumb')
				.forEach((t) => t.classList.remove('is-active'));
			thumb.classList.add('is-active');
			const img = thumb.querySelector('img');
			if (img && mainImg) {
				const large = img.src.replace(/\/(\d{2,4})\/(\d{2,4})$/, '/900/700');
				mainImg.src = large;
			}
		});
	});

	// Contenu des onglets
	const tabs = document.querySelectorAll('.tabs .tab');
	const panel = document.querySelector('.details .panel');
	const contents = {
		Description: `<p>Un essentiel du dressing : coton bio doux, finitions propres, parfait pour un look minimal. Coupe regular pour un confort max.</p>
		  <ul class="list"><li>Coupe : regular</li><li>Col : rond</li><li>Entretien : 30°C</li></ul>`,
		Composition: `<p>100% coton biologique certifié.</p>`,
		Livraison: `<p>Livraison 48–72h. Retours sous 14 jours.</p>`,
	};

	tabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			tabs.forEach((t) => t.classList.remove('is-active'));
			tab.classList.add('is-active');
			const key = tab.textContent.trim();
			if (panel && contents[key]) panel.innerHTML = contents[key];
		});
	});

	// Ajouter au panier et favoris (mise à jour du badge uniquement sur cette page)
	const addBtn = document.querySelector('.cta .btn--primary');
	const favBtn = document.querySelector('.cta .btn--ghost');
	const badge = document.querySelector('.cart-badge');

	addBtn?.addEventListener('click', () => {
		const qty = parseInt((qtyValue?.textContent || '1').trim(), 10) || 1;
		const current = parseInt((badge?.textContent || '0').trim(), 10) || 0;
		const next = current + qty;
		if (badge) badge.textContent = String(next);
		alert(`Ajouté au panier: T-shirt Basic (x${qty})`);
	});

	favBtn?.addEventListener('click', () => {
		const active = favBtn.classList.toggle('is-active');
		favBtn.textContent = active ? 'Ajouté aux favoris' : 'Ajouter aux favoris';
	});
});

