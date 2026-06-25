/**
 * Flipkart Parallel Execution – Playwright + TypeScript
 *
 * Tests run fully in parallel (fullyParallel: true in playwright.config.ts).
 * Each test gets its own browser context → no shared state between workers.
 *
 * Test Cases:
 *   TC-01 : Validate home page URL
 *   TC-02 : Search for "iphone 5" using the search box
 *   TC-03 : Validate the first listed iPhone in search results
 */

import { test, expect } from '@playwright/test';
import { FlipkartHomePage } from './pages/FlipkartHomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';

// ─── Shared constant ──────────────────────────────────────────────────────────
const SEARCH_QUERY = 'iphone 5';
const BASE_URL     = 'https://www.flipkart.com';

// ─── TC-01 : Validate Home Page URL ──────────────────────────────────────────
test('TC-01 | Validate Flipkart home page URL', async ({ page }) => {
  const homePage = new FlipkartHomePage(page);

  await homePage.navigate();
  await homePage.dismissPopup();

  const currentURL = await homePage.getURL();

  console.log(`[TC-01] Current URL: ${currentURL}`);

  expect(currentURL).toContain(BASE_URL);
  expect(page).toHaveURL(/flipkart\.com/);

  console.log('[TC-01] ✅ Home page URL validated successfully.');
});

// ─── TC-02 : Search for "iphone 5" ───────────────────────────────────────────
test('TC-02 | Search for "iphone 5" using search box', async ({ page }) => {
  const homePage     = new FlipkartHomePage(page);
  const resultsPage  = new SearchResultsPage(page);

  await homePage.navigate();
  await homePage.dismissPopup();

  console.log(`[TC-02] Searching for: "${SEARCH_QUERY}"`);
  await homePage.searchFor(SEARCH_QUERY);

  // Wait for search results to load
  await resultsPage.waitForResults();

  // URL should reflect the search query
  await expect(page).toHaveURL(new RegExp(`q=${encodeURIComponent(SEARCH_QUERY)}`, 'i'));

  const firstProduct = await resultsPage.getFirstProductName();
  console.log(`[TC-02] First result: "${firstProduct}"`);

  expect(firstProduct.length).toBeGreaterThan(0);
  console.log('[TC-02] ✅ Search box functionality validated successfully.');
});

// ─── TC-03 : Validate First Listed iPhone in Results ─────────────────────────
test('TC-03 | Validate first listed iPhone in search results', async ({ page }) => {
  const homePage    = new FlipkartHomePage(page);
  const resultsPage = new SearchResultsPage(page);

  await homePage.navigate();
  await homePage.dismissPopup();

  await homePage.searchFor(SEARCH_QUERY);
  await resultsPage.waitForResults();

  // ── Assertion 1: First product name should contain "iphone" (case-insensitive)
  const firstProductName = await resultsPage.getFirstProductName();
  console.log(`[TC-03] First product name: "${firstProductName}"`);

  expect(firstProductName.toLowerCase()).toContain('iphone');

  // ── Assertion 2: First product price should be present
  const firstProductPrice = await resultsPage.getFirstProductPrice();
  console.log(`[TC-03] First product price: "${firstProductPrice}"`);

  expect(firstProductPrice.length).toBeGreaterThan(0);
  // Price should contain ₹ symbol or a numeric value
  expect(firstProductPrice).toMatch(/[₹\d,]+/);

  // ── Assertion 3: Total results on page should be > 0
  const allNames = await resultsPage.getAllProductNames();
  console.log(`[TC-03] Total products found on page: ${allNames.length}`);

  expect(allNames.length).toBeGreaterThan(0);

  console.log('[TC-03] ✅ First listed iPhone validated successfully.');
});
