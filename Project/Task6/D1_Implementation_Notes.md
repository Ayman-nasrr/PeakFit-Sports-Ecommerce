# Section 6 — D1 Implementation Notes

## Official requirements
- Search by product name.
- Filter by category, price range and rating.
- Sort by price and newest.
- Pagination or infinite scroll.
- Results update without a full page reload.
- Data comes from JSON or an API layer that can be replaced by the real backend.

## Implementation
1. The mock catalogue is stored separately in assets/data/products.json.
2. js/data/product-repository.js exposes async loadProducts() and getProduct() functions through Fetch.
3. Header search dispatches an input event. On the Product Listing page the results update without navigation or full page reload.
4. Category, price and rating filters combine using AND logic.
5. Sorting supports Recommended, Price low-to-high, Price high-to-low and Newest first.
6. Pagination displays six products per page.
7. Loading, empty and catalogue-error states are available.

The createdAt dates in products.json are sample values used for the newest-first demo sort, not production catalogue records.

## Browser test checklist
- Search for Resistance Bands Set; verify it is the only result.
- Search for a non-existing product; verify the empty-result state appears.
- Select Gym & Strength and minimum rating 4.5; verify both conditions apply together.
- Set minimum price 300 and maximum price 1900; verify only matching products remain.
- Sort by price low-to-high and high-to-low; verify order changes.
- Select Newest first; verify Training Duffle Bag appears first using sample createdAt values.
- Navigate to page 2; verify the URL does not change and two products are visible.
- Clear filters; verify all controls are reset.
- Use keyboard-only operation for the search, checkboxes, selects and pagination.

## Status
D1 implementation is complete pending a successful browser test run and manual keyboard-only verification.
