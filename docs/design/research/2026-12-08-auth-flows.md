# Sign-up and sign-in with the least friction

> First pass, with read-only page fetches. The browser pass, [2026-12-08-auth-flows-browser.md](2026-12-08-auth-flows-browser.md), corrects and adds to it: read that first.

Research for PLAN M17.7. Brief: `.ai/briefs/r-auth-flows.md`. Date: 2026-12-08.

## Research findings

1. **Forced account creation costs carts.** Baymard: "18% of users abandon a checkout if they're
   forced to create an account"; its 2022 survey puts it at "24% of US internet shoppers have
   abandoned one or more shopping carts during the past quarter due solely to forced account
   creation (4,384 respondents, US adults, 2022)". https://baymard.com/blog/reduce-cart-abandonment,
   https://baymard.com/blog/make-guest-checkout-prominent

2. **Create the account after the order, not before.** "Delaying the option to create an account
   until the Confirmation Step is a better-performing strategy"; at that point only "one or two
   password fields" are needed, yet "84% of sites fail to do so". Users must be told at the
   account step that this option comes at the end. https://baymard.com/blog/checkout-flow-average-form-fields

3. **Guest must be the loudest, first option.** "47% of sites fail to make 'Guest Checkout' the
   most prominent option"; it must be a button (not a text link), above sign-in, labelled with the
   word "Guest". Pitfall 4: offering guest only after an email is entered makes some users think an
   account is mandatory. https://baymard.com/blog/make-guest-checkout-prominent

4. **Fields matter more than steps.** Average checkout: "5.1 steps", "11.3 form fields"; "most
   sites need only 8 form fields"; "17% of users have abandoned due to checkout complexity".
   https://baymard.com/blog/checkout-flow-average-form-fields

5. **One name field.** With two name fields "42% of participants typed their full name in the
   'First Name' field at least once"; with a single "Full Name" field "only 4% of users briefly
   hesitated"; "89% of sites have more than one 'name' field". Hide "Address Line 2" behind a link
   ("30% of participants came to a stop") and billing address by default (24% don't).
   https://baymard.com/blog/checkout-flow-average-form-fields

6. **Keep passwords trivial or skip them.** "82% of e-commerce sites have very complex password
   requirements"; the recommended minimum is "8 characters (or 6 if machine generated)" with no
   other restrictions. Forgotten passwords plus reset emails caused "an 18.75% average checkout
   abandonment rate" in testing, up to 19% among existing account users.
   https://baymard.com/blog/password-requirements-and-password-reset

7. **NN/g: no duplicate fields, minimum data, visible password.** "Do not repeat fields (e.g., two
   password fields, two email fields)… typing them twice is twice as painful"; "Ideally, email and
   password should be enough"; offer social/Google login; "If you must confirm credentials, do so by
   sending users a code in a text message instead of a link through email". Password rules must be
   disclosed before typing. https://www.nngroup.com/articles/checklist-registration-login/

8. **NN/g on passwordless.** OTP costs: the user must "wait for the OTP" and "access the OTP and
   input it"; "accessing the OTP is more difficult when the link is sent through email" (app
   switching, spam). Advice: let users later add a password, support biometrics, and "let users
   choose between email and text messages" for the code.
   https://www.nngroup.com/articles/passwordless-accounts/

9. **Phone-number identity + SMS code is normal in mobile-first markets.** In China the "mobile
   number" is the identifier and OTP "is being widely used as a convenient alternative to logging in
   with passwords"; an email OTP is "more tedious than reading a text message". Caveat: a shared or
   stolen unlocked phone lets others in. https://www.nngroup.com/articles/mobile-login-china/

10. **Phone numbers are the field people refuse.** "14%" of 1,026 shoppers would "never give an
    online store this information"; some type fake numbers; "39% of sites require a phone number
    without any explanation". Fix: short inline reason ("in case we need to contact you about your
    order"), mark it optional, or drop it. https://baymard.com/blog/explain-phone-number-field

## Flows step by step

### shoppy.mn

`https://shoppy.mn/auth`: one field, "И-мэйл хаяг эсвэл гар утасны дугаар", button
"Үргэлжлүүлэх", link "Шинэ хэрэглэгч болох Бүртгүүлэх", plus "Facebook-ээр нэвтрэх",
"Gmail-ээр нэвтрэх", "Toki-р нэвтрэх" (owner's screenshots, 2026-12-08). Google's index of
`https://shoppy.mn/auth/register` shows the registration step as "И-мэйл хаяг, гар утас" with
"Буцах" and "Бүртгүүлэх", i.e. two fields, no password field visible. Their FAQ has a section
"Бүртгүүлэх/Нэвтрэх заавар" (`https://shoppy.mn/FAQ`), but the body did not render for me.

**What happens after "Үргэлжлүүлэх" is unverified.** The site is a client-rendered React app
(`<noscript>… enable JS …</noscript>`); no stream, no SSR text. One Shoppy-branded sibling store,
shoppyhub.mn, states registration sends "нэвтрэх нэг удаагийн нууц үг" to both the email and the
phone entered, and its FAQ says the code arrives by email or SMS
(https://shoppyhub.mn/terms-condition, https://shoppyhub.mn/mn/QA, indexed text only — that site is
also JS-rendered). Treat that as a hint about the Shoppy family's pattern, not as verified shoppy.mn
behaviour.

### Shopify new customer accounts

Email only → "a one-time 6-digit verification code"; "A password isn't required to sign in". No
separate sign-up: "If someone signs in with an email address that's not associated with an existing
customer profile, then a new customer profile is created automatically." Session "persist[s] for up
to 365 days"; profile auto-fills checkout. Optional add-ons: "Sign in with Shop" (passkeys) and
"Social sign-in … Google and Facebook". https://help.shopify.com/en/manual/customers/customer-accounts/new-customer-accounts

### Shop Pay

Email is required to save anything ("Customers who only enter a phone number in the contact field
aren't prompted to save"). Verification is "their Shop passkey or a unique six-digit code that they
receive by text message or email"; a recognised device skips the code.
https://help.shopify.com/en/manual/payments/shop-pay, https://help.shopify.com/en/manual/payments/shop-pay/shop-pay

### Amazon (identifier-first)

One field first: "Email or mobile phone number" → "Continue", with consent text under the button:
"By continuing, you agree to Amazon's Conditions of Use and Privacy". Only then a password or a
verification code. Account creation asks name, then mobile/email, then a code. Amazon's help pages
returned 503 to me, so this comes from a user-quoted copy of the page
(https://community.brave.com/t/amazon-store-web-pages-still-not-loading-properly/240863) and
step-by-step guides; verify before relying on exact wording.

### Kaspi.kz (phone-first, no password)

Identity is the phone number. "SMS-код — это уникальный код, который приходит на ваш мобильный
телефон для подтверждения регистрации, входа и платежей в Kaspi.kz."
"Войти в приложение Kaspi.kz можно только по коду доступа. Это комбинация из 4 или 6 цифр,
которую вы устанавливаете сами", then fingerprint or Face ID.
https://guide.kaspi.kz/client/ru/pay/message/general/q12549,
https://guide.kaspi.kz/client/ru/app/registration/q16478

## Mongolia

Phone number is the default identity. Unegui (largest classifieds) registers on a phone number
alone: "Бүртгүүлэхдээ зөвхөн гар утасны дугаар оруулах ёстойг анхаарна уу"; a verification code
arrives by SMS, and verifying the number is justified as anti-fraud trust ("итгэл төрүүлж байгаа").
https://m.unegui.mn/help

shop.mn's customer registration is phone + email with a "Код илгээх" button
(https://app.shop.mn/register). Monpang's terms: "Утасны дугаар + нэг удаагийн баталгаажуулах код
(SMS)" (https://www.monpang.mn/terms-of-service). TOMY.mn's guide lists "Утасны дугаараар нэг
удаагийн код (OTP) авах", "И-мэйл хаягаараа нууц үг үүсгэн бүртгүүлэх" and "Facebook хаягаараа"
(indexed text; page is JS: https://tomy.mn/guide). A paid-SMS variant exists: Shivey logs in when
the user texts 144773, with the 150₮ SMS charged to the user and verified through Verify.MN
(https://shivey.mn/terms).

Toki is offered as a login button on shoppy.mn (owner's screenshot). Toki's own app is not pure
OTP: phone → "Овог, Нэр, РД, Нэвтрэх нууц үг" → 4-digit code by SMS → 4-digit payment PIN
(https://help.toki.mn/kWiVB2/RCPVB4); its site says the account has a "10-character password", every
sign-in gets "a one-time code sent to your phone", and payments a "4-digit PIN"
(https://toki.mn/en). I found no page on toki.mn documenting third-party "Sign in with Toki" for
shops, so treat shop-level Toki login as a shoppy.mn-only observation.

## When to ask for what

**Inference — recommended flow** (phone-first, Mongolian, 30–50, phones, QPay):

- **Sign-in page**: one field "Утасны дугаар эсвэл и-мэйл", one button "Үргэлжлүүлэх", a short line
  "Бүртгэлгүй бол шинээр үүснэ" (no "register" step to choose), then a 4–6 digit code by SMS (email
  as the fallback the user picks). Same page for new and returning users, exactly like Shopify.
  Below it, second-tier: "Facebook", "Google", "Toki". No password field anywhere.
- **Checkout**: guest by default. Ask name (single "Овог нэр"), phone (delivery contact, with inline
  reason), address; billing hidden behind "Хүргэлтийн хаягтай ижил". Email optional or asked as
  receipt address after the phone. Passwords appear only as an optional "нэвтрэх нууц үг тохируулах"
  inside the account after the first order.
- **Why**: it removes every Baymard failure mode at once — no forced registration (18–24% loss), no
  account creation to distract at checkout (84% fail this), no repeat-password and no password
  reset (18.75% abandonment), one name field (42% error rate gone) — and matches the local
  convention (Unegui, shop.mn, monpang, Kaspi, China).

Trade-offs to decide on:

- **Passwordless (SMS/email code) vs password.** Code: no recall failures, no "forgot password"
  emails, better on phones; costs one SMS per sign-in, depends on delivery, and a shared or stolen
  unlocked phone is a risk (NN/g). Password: works offline and with password managers, but Baymard's
  reset-abandonment numbers are worse than any SMS cost. Keep sessions long (Shopify: 365 days) so
  the code is rare, and never require a password to buy.
- **Phone vs email as the identifier.** Phone matches Mongolia and lets the same field serve login
  and delivery; email matches receipts and account recovery. Ask phone first, email as an optional
  second field at checkout, and let returning users sign in with either.
- **Legal text.** Amazon's pattern (consent sentence under the "Continue" button) plus links to
  Үйлчилгээний нөхцөл / Нууцлалын бодлого; one line, and never pre-tick a marketing box
  (https://www.nngroup.com/articles/optional-registration/).
- **API consequence for the lead**: identity must be one "contact" (phone or email) that can be
  verified by a code, with account creation on first order and a password optional later — today's
  register(email, password, first/last name) shape cannot express it.

## Sources

- https://baymard.com/blog/reduce-cart-abandonment
- https://baymard.com/blog/make-guest-checkout-prominent
- https://baymard.com/blog/checkout-flow-average-form-fields
- https://baymard.com/blog/password-requirements-and-password-reset
- https://baymard.com/blog/explain-phone-number-field
- https://www.nngroup.com/articles/passwordless-accounts/
- https://www.nngroup.com/articles/checklist-registration-login/
- https://www.nngroup.com/articles/optional-registration/
- https://www.nngroup.com/articles/mobile-login-china/
- https://help.shopify.com/en/manual/customers/customer-accounts/new-customer-accounts
- https://help.shopify.com/en/manual/payments/shop-pay
- https://help.shopify.com/en/manual/payments/shop-pay/shop-pay
- https://guide.kaspi.kz/client/ru/pay/message/general/q12549
- https://guide.kaspi.kz/client/ru/app/registration/q16478
- https://m.unegui.mn/help
- https://app.shop.mn/register
- https://www.monpang.mn/terms-of-service
- https://tomy.mn/guide
- https://shivey.mn/terms
- https://help.toki.mn/kWiVB2/RCPVB4
- https://toki.mn/en
- https://shoppyhub.mn/terms-condition
- https://shoppyhub.mn/mn/QA
- https://community.brave.com/t/amazon-store-web-pages-still-not-loading-properly/240863

## Could not read

- https://shoppy.mn/auth, https://shoppy.mn/auth/register, https://shoppy.mn/FAQ, https://shoppy.mn/terms —
  client-rendered React app; fetch returns only the loader shell and `<noscript>` text. Used the
  owner's screenshots and Google-indexed page/FAQ titles instead.
- https://shoppyhub.mn/mn/QA — JS-rendered; only the page chrome loaded, FAQ body came from the search
  engine's index.
- https://tomy.mn/guide — title only (JS app); used indexed text.
- https://www.amazon.com/gp/help/customer/display.html?nodeId=TQ2Hs0FBkC4Y6eaL7A and the
  amazon.co.uk equivalent — HTTP 503 (bot protection). Amazon flow described from a quoted copy of
  the sign-in page plus guides.
- https://help.toki.mn/login — 404; used the article URL instead.
- https://baymard.com/blog/current-state-of-checkout, https://baymard.com/blog/guest-checkout,
  https://baymard.com/premium/blog/delayed-account-creation — empty/error pages (the free research
  article versions linked above were used instead).
