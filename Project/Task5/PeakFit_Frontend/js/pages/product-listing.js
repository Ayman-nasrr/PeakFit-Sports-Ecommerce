const selectedCategory = new URLSearchParams(window.location.search).get('category');
const categoryNames = { gym: 'Gym & Strength', football: 'Football & Team Sports', running: 'Running & Activewear' };
const title = document.querySelector('[data-listing-title]');
const intro = document.querySelector('[data-listing-intro]');
const cards = [...document.querySelectorAll('pf-product-card')];
if (selectedCategory && categoryNames[selectedCategory]) {
  if (title) title.textContent = categoryNames[selectedCategory];
  if (intro) intro.textContent = `Explore ${categoryNames[selectedCategory].toLowerCase()} essentials from the PeakFit catalogue.`;
  const expectedCategory = categoryNames[selectedCategory];
  let visibleCount = 0;
  cards.forEach((card) => {
    const matches = card.dataset.category === expectedCategory;
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  });
  const count = document.querySelector('.pf-result-count');
  if (count) count.textContent = `${visibleCount} products found`;
}
