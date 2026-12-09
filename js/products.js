(() => {
  const { P } = FS;
  const $ = id => document.getElementById(id);
  const sizes = FS.S.sizes || ['৮×১০ ইঞ্চি', '১২×১৮ ইঞ্চি'];
  const categories = [...new Set(P.map(product => product.cat).filter(Boolean))];
  const categoryList = $('cats');
  const productGrid = $('grid');
  const sortSelect = $('sort');
  const lightbox = $('lb');
  const lightboxBox = $('lbbox');
  const closeButton = $('lbx');

  let visibleProducts = P.slice();
  let currentIndex = 0;
  let activeCategory = '';
  let touchStartX = null;
  let returnFocusTo = null;

  function renderCategories() {
    if (!categories.length) {
      categoryList.hidden = true;
      return;
    }

    categoryList.hidden = false;
    categoryList.innerHTML = ['', ...categories]
      .map(category => {
        const selected = category === activeCategory;
        const label = category ? esc(category) : 'সব';

        return `<button type="button" class="chip${selected ? ' on' : ''}" data-c="${esc(category)}" aria-pressed="${selected}">${label}</button>`;
      })
      .join('');
  }

  function renderProducts() {
    visibleProducts = P.filter(
      product => !activeCategory || product.cat === activeCategory
    );

    if (sortSelect.value === 'lo') {
      visibleProducts.sort((a, b) => a.prices[0] - b.prices[0]);
    } else if (sortSelect.value === 'hi') {
      visibleProducts.sort((a, b) => b.prices[0] - a.prices[0]);
    }

    productGrid.innerHTML = visibleProducts
      .map(
        (product, index) => `
          <button type="button" class="card" data-i="${index}" aria-label="${esc(product.name)} বিস্তারিত">
            ${thumb(product)}
            <h3>${esc(product.name)}</h3>
            <div class="p">${tk(product.prices[0])} থেকে</div>
            <span class="btn sm">বিস্তারিত দেখুন</span>
          </button>`
      )
      .join('') || '<p class="sub">শীঘ্রই নতুন ফ্রেম আসছে।</p>';
  }

  function renderProductDetails(product) {
    const category = product.cat
      ? `<small class="tagc">${esc(product.cat)}</small>`
      : '';
    const prices = sizes
      .map(
        (size, index) => `
          <li><span>${esc(size)}</span><b>${tk(product.prices[index])}</b></li>`
      )
      .join('');

    $('lbinfo').innerHTML = `
      ${category}
      <h3>${esc(product.name)}</h3>
      <p>${esc(product.desc)}</p>
      <ul>${prices}</ul>
      <a class="btn fill" href="order.html?p=${esc(product.id)}">এই ফ্রেম অর্ডার করুন</a>
      <p class="lbhint">ছবিতে ট্যাপ করে জুম করুন · ‹ › দিয়ে অন্য ফ্রেম দেখুন</p>`;
  }

  function showProduct(index) {
    if (!visibleProducts.length) return;

    currentIndex = (index + visibleProducts.length) % visibleProducts.length;
    const product = visibleProducts[currentIndex];

    lightboxBox.classList.remove('z');
    lightboxBox.innerHTML = thumb(product);
    $('lbc').textContent = `${bn(currentIndex + 1)} / ${bn(visibleProducts.length)}`;
    renderProductDetails(product);
  }

  function openLightbox(index, trigger) {
    returnFocusTo = trigger;
    showProduct(index);
    lightbox.classList.add('on');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('on');
    document.body.style.overflow = '';
    returnFocusTo?.focus();
  }

  function setZoomOrigin(event) {
    const bounds = lightboxBox.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;

    lightboxBox.style.setProperty('--ox', `${x}%`);
    lightboxBox.style.setProperty('--oy', `${y}%`);
  }

  sortSelect.addEventListener('change', renderProducts);

  categoryList.addEventListener('click', event => {
    const button = event.target.closest('.chip');
    if (!button) return;

    activeCategory = button.dataset.c;
    renderCategories();
    renderProducts();
  });

  productGrid.addEventListener('click', event => {
    const card = event.target.closest('.card');
    if (!card) return;

    openLightbox(Number(card.dataset.i), card);
  });

  closeButton.addEventListener('click', closeLightbox);
  $('lbp').addEventListener('click', () => showProduct(currentIndex - 1));
  $('lbnx').addEventListener('click', () => showProduct(currentIndex + 1));

  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('on')) return;

    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showProduct(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showProduct(currentIndex + 1);
    }
  });

  lightboxBox.addEventListener('click', event => {
    setZoomOrigin(event);
    lightboxBox.classList.toggle('z');
  });

  lightboxBox.addEventListener('pointermove', event => {
    if (lightboxBox.classList.contains('z')) setZoomOrigin(event);
  });

  lightboxBox.addEventListener(
    'touchstart',
    event => {
      touchStartX = event.touches[0].clientX;
    },
    { passive: true }
  );

  lightboxBox.addEventListener(
    'touchend',
    event => {
      if (touchStartX === null) return;

      const distance = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;

      if (!lightboxBox.classList.contains('z') && Math.abs(distance) > 60) {
        showProduct(currentIndex + (distance < 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  renderCategories();
  renderProducts();
})();
