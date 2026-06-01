import {test, expect} from '@playwright/test';

//TC01: Verify that the homepage loads successfully
test('Homepage loads successfully', async ({page}) => {
  await page.goto('https://safora.se/en/');
  const title = await page.title();
  expect(title).toBe('Safora - Industrial Safety Management System & Platform');
});

//TC02: verify the contact page loads successfully
test('contact page loads successfully',async ({page}) => {
  await page.goto('https://safora.se/en/contact.html');
  const title = await page.title();
  expect(title).toBe('Get in Touch With Us - Safora');
});

// TC-03: Contact Form - Submit with empty fields - Validation errors shown
test('Contact form shows validation errors when submitted empty', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // Click submit without filling anything
  await page.click('button[type="submit"]');

  // --- Check each field individually and print its validation message ---

  const nameField    = page.locator('input[name="name"]').first();
  const emailField   = page.locator('input[name="email"]').first();
  const phoneField   = page.locator('input[name="phone"]').first();
  const messageField = page.locator('textarea[name="message"]').first();

  // Get and print validation messages
  const nameError    = await nameField.evaluate((el: HTMLInputElement) => el.validationMessage);
  const emailError   = await emailField.evaluate((el: HTMLInputElement) => el.validationMessage);
  const phoneError   = await phoneField.evaluate((el: HTMLInputElement) => el.validationMessage);
  const messageError = await messageField.evaluate((el: HTMLInputElement) => el.validationMessage);

  console.log('❌ Name field error    :', nameError);
  console.log('❌ Email field error   :', emailError);
  console.log('❌ Phone field error   :', phoneError);
  console.log('❌ Message field error :', messageError);

  // --- Assert each required field is invalid ---
  await expect(nameField).toHaveJSProperty('validity.valueMissing', true);
  await expect(emailField).toHaveJSProperty('validity.valueMissing', true);
  await expect(messageField).toHaveJSProperty('validity.valueMissing', true);
});

// TC-04: Contact Form - Submit with empty fields - Browser native validation shown
test('Contact form shows browser validation when submitted empty', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // Click submit without filling anything
  await page.click('button[type="submit"]');

  // Check browser native validation triggered on any required field
  const invalidField = page.locator('input:invalid, textarea:invalid').first();
  await expect(invalidField).toBeVisible();
});

// TC-05: Contact Form - Enter an invalid email - Email validation error shown
test('Contact form shows email validation error for invalid email', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // Fill in the form with an invalid email
 
  await page.fill('input[name="email"]',       'invalid-email');
  const invalidEmailField = page.locator('input[name="email"]').first();
  await expect(invalidEmailField).toHaveJSProperty('validity.typeMismatch', true);
});

// TC-06: Contact Form - Enter an invalid phone number - Phone validation error shown
test('Contact form shows phone validation error for invalid phone number', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // Fill in the form with an invalid phone number (less than 7 digits)
  await page.fill('input[name="phone"]', 'invalid');
  const invalidPhoneField = page.locator('input[name="phone"]').first();
  
  // Get the validation message
  const validationMessage = await invalidPhoneField.evaluate((el: HTMLInputElement) => el.validationMessage);
  console.log('Phone validation error:', validationMessage);
  
  // Check that field is invalid (pattern mismatch for custom validation)
  await expect(invalidPhoneField).toHaveJSProperty('validity.valid', false);
});

 
// TC-07: English/Swedish language switch - Click SV button - Page switches to Swedish
test('Language switches to Swedish when SV is clicked', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // SV link is in the header navigation - use getByRole to find it
  const svLink = page.getByRole('link', { name: 'SV' });
  await svLink.first().click();

  // Wait for Swedish page to load
  await page.waitForLoadState('networkidle');

  // Assert 1 - URL changed to Swedish version
  await expect(page).toHaveURL('https://safora.se/sv/kontakta-oss.html');

  // Assert 2 - Page title is correct
  await expect(page).toHaveTitle('Kontakta Oss - Safora');

  // Screenshot as proof
  await page.screenshot({ path: 'swedish-page.png' });
});


// TC-09: Page is responsive on mobile - Resize browser to 375px - Layout adjusts correctly
test('Contact page is responsive on mobile view', async ({ page }) => {
  // Set viewport to mobile size (iPhone SE)
  await page.setViewportSize({ width: 375, height: 812 });

  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  // Assert 1 - Viewport meta tag exists and is correct
  const viewportMeta = await page.locator('meta[name="viewport"]')
    .getAttribute('content');
  expect(viewportMeta).toContain('width=device-width');
  expect(viewportMeta).toContain('initial-scale=1');

  // Assert 2 - No significant horizontal overflow
  const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  expect(bodyWidth).toBeLessThanOrEqual(400);

  // Assert 3 - At least one logo image exists in DOM (even if some are hidden)
  const logoCount = await page.locator('img[alt*="Safora"]').count();
  expect(logoCount).toBeGreaterThan(0);

  // Assert 4 - Send Message button is visible on mobile
  const sendButton = page.locator('button[type="submit"]');
  await expect(sendButton).toBeVisible();

  // Assert 5 - Page heading is visible on mobile
  const heading = page.locator('h2:has-text("Let\'s Build a Safer Workplace")');
  await expect(heading).toBeVisible();

  // Screenshot as proof of mobile layout
  await page.screenshot({ path: 'mobile-view.png', fullPage: true });
});

test('Contact form submits successfully with valid data', async ({ page }) => {
  await page.goto('https://safora.se/en/contact.html', { timeout: 60000 });
  await page.waitForLoadState('networkidle');

  await page.waitForSelector('button[type="submit"]', { timeout: 15000 });

  // Fill in the form fields
  await page.fill('input[name="name"]',        'Test User');
  await page.fill('input[name="email"]',       'test@example.com');
  await page.fill('input[name="phone"]',       '+94771234567');
  await page.fill('textarea[name="message"]',  'This is an automated test message.');

  // PAUSE here - you manually click the captcha in the browser
  await page.pause();

  // After you click captcha, press Resume in the Playwright inspector
  await page.click('button[type="submit"]');

  await page.waitForSelector('#swal2-html-container', { timeout: 30000 });
  const popup = page.locator('#swal2-html-container');
  await expect(popup).toBeVisible();
  await expect(popup).toHaveText('Your message has been sent successfully.');

  await page.screenshot({ path: 'after-submit.png' });
});