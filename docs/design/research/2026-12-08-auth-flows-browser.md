# Sign-up and sign-in: second pass in the browser

Research for PLAN M17.7. Brief: `.ai/briefs/r-auth-flows-c.md` (the brief's "Report" line says
`r-auth-flows-b.md`; saved as `r-auth-flows-c.md` per its file name and the `hc` line). Date: 2026-12-08.
Owner's Chrome, desktop viewport 1384 × 797, signed out of every shop except Amazon (below).

## shoppy.mn

**`https://shoppy.mn/auth`** (desktop). `h2` "Нэвтрэх". One field only: `<label>` "Нэвтрэх"
(`id/data-testid=login`, `autocomplete=username`, `type=text`, no `inputmode`), placeholder
"И-мэйл хаяг эсвэл гар утасны дугаар". Primary button "Үргэлжлүүлэх": 476 px wide, 48 px tall,
radius 8, background `#35B9CF`, 16 px/500. Below: "Шинэ хэрэглэгч болох" + link "Бүртгүүлэх"
(→ `/auth/register`), "эсвэл", then three 56 px buttons with icons: "Facebook - ээр нэвтрэх"
(`#3B5998`), "Gmail - ээр нэвтрэх" (white, 2 px `#BBBCBD`), Toki "-р нэвтрэх" (`#FFDD00`,
`<i class="toki-icon">`; the label really is just "-р нэвтрэх"). Legal line, verbatim:
"И-мэйл хаяг, утасны дугаараа оруулан үргэлжлүүлэх товчийг дарснаар, эсхүл бусад нөхцөл /Facebook,
Apple ID, Gmail гэх мэт/-ийг ашиглан Shoppy.mn вебсайтад нэвтэрснээр Таныг тус вебсайтын
Үйлчилгээний нөхцөл болон Нууцлалын бодлогыг хүлээн зөвшөөрсөнд тооцно." (14 px, `#A4A4A4`, links
to `/terms` and `/privacy`). Footer: link to cody.mn, "All rights reserved. Copyright © 2026 CODY LLC."
Type: Commissioner (h2 "Averta CY"), body 14 px `#242424`; card 476 px, top padding 80 px.

**`https://shoppy.mn/auth/register`**: h2 "Бүртгүүлэх", subtitle "И-мэйл хаяг, гар утас", the
**same single field**, "Та бүртгэлтэй бол Нэвтрэх", buttons "Буцах" / "Бүртгүүлэх" (disabled while
empty). Corrects: Google's indexed "two fields, one for email, one for phone" is wrong — the two
words are a subtitle; there is one input.

**After "Үргэлжлүүлэх" with `test@example.com`** it goes to **`/auth/agreement`** (h2 "Бүртгүүлэх"):
`Таны "test@example.com" и-мэйл хаяг нь CODY платформын доорх сайтад бүртгэлтэй байна.` + a list
("shoppy / хэрэглэгч болсон: -"), a note "Та CODY платформын дээрх вебсайтад бүртгэгдсэн байгаа тул
дахин бүртгэлийн мэдээлэл бөглөх шаардлагагүй уг вебсайтад нэвтрэх боломжтой байна.", one checkbox
"shoppy.mn-д cody нэвтрэх эрхээр бүртгэл үүсгэхийг хүлээн зөвшөөрч байна." (gate for "Нэвтрэх"),
"Буцах"/"Нэвтрэх", "эсвэл Өөр и-мэйл хаягаар Бүртгүүлэх". No code, no password here. How I know:
the network call is `POST https://api3.cody.mn/graphql`, `mutation authCheckLogin(input:{login})`,
returning `{exists, agreement, type:"email", totp, first_agreement}` — this email exists on the
CODY platform but has never agreed to shoppy.mn.

**After "Нэвтрэх"** (password screen, still `/auth`): h2 "Нэвтрэх"; field 1 label "Нэвтрэх",
disabled, prefilled; field 2 label "Нууц үг" (required), placeholder "******", eye toggle,
`autocomplete=current-password`; "Нууц үгээ мартсан бол энд дарна уу" → `/auth/reset-password`;
"Буцах"/"Нэвтрэх"; error text "Нууц үг буруу байна". So shoppy is **email or phone + password**,
not passwordless.

**For a new identifier** (read from the page's own JS chunks `10358`, `80915`, `41842`; not clicked,
because `test@example.com` already exists): step 2 label "И-Мэйл хаягт ирсэн кодыг оруулна уу"
(placeholder "******"; phone variant "Таны утсанд ирсэн кодыг оруулна уу" with a 4-digit input),
then "Нууц үг үүсгэх" + confirm ("Нууц үг таарахгүй байна") + checkbox, toast "Амжилттай бүртгэл
үүслээ. Бүртгүүлсэн эрхээрээ нэвтэрнэ үү."; mutation `authRegister(login, token, password,
firstName, lastName)` — first/last name are never shown. `/auth/reset-password`: "Нууц үг сэргээх",
"Та бүртгэлтэй и-мэйл хаяг эсвэл утасны дугаараа оруулна уу", button "Баталгаажуулах код авах".

**FAQ** (https://shoppy.mn/FAQ, item 1, "Сүүлд шинэчлэгдсэн 2022/10/31") agrees: "Фэйсбүүк хаягаар
шууд нэвтэрнэ эсвэл ашигладаг и-мэйл хаягаа оруулна."; "Бүртгүүлэх/Нэвтрэх нууц үгээ оруулаад
нэвтэрнэ. Хэрэглэгч shoppy.mn - д бүртгүүлэх үед цахим шуудангийн хаяг болон хэрэглэгчийн
үүсгэсэн нууц үг системд хадгалагдана."; reset needs "баталгаажуулах код".

**Phone view:** not rendered — see "Could not read". From the site's CSS at `max-width:992px`:
content padding 16 px sides / 100 px bottom, footer hidden, "Нууц үгээ мартсан" centred, and the
button row becomes `position:fixed;bottom:0;left:0;right:0;padding:12px 16px` with the primary
button `width:100%!important` and the secondary ("Буцах") `display:none`. The field set itself does
not change.

## Mongolian shops

| shop | identifier | password or code | social | sign-up fields |
|---|---|---|---|---|
| nomin.mn | "Утасны дугаар" tab, plus "Картын дугаар"/"Бизнес карт" tabs | password "Нууц үг" | Upoint only ("Upoint-р нэвтрэх") | Овог, Нэр, И-мэйл хаяг, Утасны дугаар, Регистрийн дугаар, one consent checkbox, "Урилгын код оруулах"; **no password on this step** ("Үргэлжлүүлэх") |
| emartmall.mn | "Имэйл" (modal on the home page) | password "Нууц үг" | GOOGLE only | Овог, Нэр, Имэйл, Утас, Нууц үг, Нууц үг давтах; no consent checkbox |
| bsb.mn (`/auth/login`) | "Утасны дугаар" with toggle "Цахим шуудан ашиглах" | password "Нууц үг" + "Сайтад сануулах" | Gmail, Toki | phone/email → SMS "6 оронтой код" ("Баталгаажуулах код илгээгдлээ") → set password (read from its JS bundle) |
| arina.mn | "Утасны дугаар" | password, rules in the label: "Нууц үг /үсэг тоо орсон 6-аас урт тэмдэгт/" | Facebook, Google ("Login with …") | Утасны дугаар + Нууц үг only, plus a "Нууцлалын бодлого" link; no name, no email, no checkbox |
| pc-mall.mn | "+976" phone | "Пин код" ("Утасны дугаар болон пин кодоо оруулж нэвтэрнэ үү"), "Намайг сана", "Пин кодоо мартсан уу?" | none | phone → "баталгаажуулах кодоо оруулна уу" |
| hunnustore.shop | И-мэйл хаяг | password (min 6) + confirm | none | Нэр, И-мэйл, Нууц үг, Нууц үг баталгаажуулах, required checkbox "Би үйлчилгээний нөхцөл болон нууцлалын бодлого-г зөвшөөрч байна" |
| unegui.mn | "Таны утасны дугаар" (+976) | SMS only, button "Мессежээр нэвтрэх"; no password | none | phone + consent checkbox: "Би Unegui.mn сайтын үйлчилгээний нөхцөл, зар нийтлэх журмыг хүлээн зөвшөөрч, мөн өөрийгөө 18 нас хүрсэн болохыг баталж байна." (login and registration are the same page) |

## Amazon and Kaspi

**Amazon**: skipped — the browser is already signed in; `/ap/signin` showed the account switcher
("Switch accounts", "Sign out", "Add account"), not the sign-in form. I did not sign out or add.

**Kaspi**: `https://kaspi.kz` header has no "Войти" link for customers (the only login link is
"Кабинет партнера Kaspi Pay"). `https://kaspi.kz/mc/#/login` (title "Кабинет продавца", also
`https://idmc.shop.kaspi.kz/login`) is: tabs "Телефон" / "Email", one field placeholder "Телефон",
button "Продолжить", link "Забыли пароль?" — identifier first, nothing else on screen.

## What changes in the earlier recommendation (Inference)

- **Corrects the passwordless read of the Shoppy family.** shoppy.mn is email/phone + password for
  returning users; a one-time code appears only when creating an account and when resetting. The
  local mixture is real: password (shoppy, nomin, emart, bsb, arina, hunnustore), PIN (pc-mall),
  SMS only (unegui, Kaspi app). Phone + code is still the best fit for us (no reset emails, matches
  unegui and Kaspi), but don't claim it is "what Mongolian shops do" — it is one of two camps.
- **One identifier field, then a button** is the shared shape (shoppy's "И-мэйл хаяг эсвэл гар
  утасны дугаар" + "Үргэлжлүүлэх", bsb's email toggle, Kaspi's tabs, nomin's tabs). Keep the single
  "Утасны дугаар эсвэл и-мэйл" field.
- **shoppy's new-user path is the counter-example**: identifier → CODY consent → code → password
  twice = four screens before a first order, plus a checkbox nobody understands ("cody нэвтрэх
  эрхээр"). Our first order must stay one guest screen; account creation after the order, code
  only, no password.
- **Consent**: shoppy gets consent from the act of pressing the button (one grey 14 px sentence);
  hunnustore and unegui use a required checkbox; nomin and emart have none. One sentence under the
  button and no pre-ticked marketing box still looks right.
- **Toki is not shoppy-only**: bsb.mn also offers Toki next to Gmail. Toki as the third button is
  justified; Facebook/Google/Toki all appear in this market, never as the only route.

## Sources

- https://shoppy.mn/auth
- https://shoppy.mn/auth/register
- https://shoppy.mn/auth/agreement
- https://shoppy.mn/auth/reset-password
- https://shoppy.mn/FAQ
- https://shoppy.mn/js/10358.679ccab7.chunk.js, https://shoppy.mn/js/80915.463346fd.chunk.js,
  https://shoppy.mn/js/41842.2931d6ef.chunk.js, https://shoppy.mn/css/56633.de0dbbb5.css,
  https://shoppy.mn/css/85689.b482430b.css
- https://api3.cody.mn/graphql (observed request/response)
- https://nomin.mn/sign-in, https://nomin.mn/sign-up
- https://emartmall.mn/ (login and register modals)
- https://bsb.mn/auth/login, https://bsb.mn/_next/static/chunks/2661-e6a9c665dc7f0e49.js
- https://arina.mn/login, https://arina.mn/register
- https://pc-mall.mn/auth/login
- https://hunnustore.shop/sign-in, https://hunnustore.shop/sign-up
- https://www.unegui.mn/profile/login/
- https://www.amazon.com/ap/signin
- https://kaspi.kz/, https://kaspi.kz/mc/#/login

## Could not read

- **Phone view (390 × 844) of any page**: `browse_emulate` rejected the viewport object in this
  session ("viewport: Expected \"reset\" | object"; it was passed as a string twice); an iframe
  probe is blocked by `X-Frame-Options: DENY`; `window.open(...,'width=390')` opened a normal tab.
  Read the `max-width:992px` rules from the CSS instead, as noted under shoppy.mn.
- https://www.amazon.com/ap/signin — browser already signed in (account switcher); skipped per brief.
- Consumer sign-in for Kaspi on the public site: no "Войти" entry on kaspi.kz; only the seller
  cabinet login (`/mc/#/login`) could be read.
