# JanSahaay

**Helping rural Bharat navigate the digital world through voice.**

JanSahaay is a multilingual, voice-first assistant designed to make government schemes, business funding information and online applications easier to understand and use. People can explain what they need in their preferred language, hear guidance, prepare their documents and complete a supported form through conversation. Typing is available alongside voice throughout the journey, with passwords entered only by typing.

Finding an opportunity is only the first step. Understanding eligibility, collecting documents and navigating unfamiliar forms can still make it difficult to apply. JanSahaay brings these steps into one guided journey: **Discover → Understand → Prepare → Act**.

### Who it is for

Our initial focus is rural and semi-urban citizens, especially women starting microbusinesses, farmers, elderly citizens and people who find English interfaces or digital forms difficult to use. The aim is to reduce dependence on intermediaries and help people access digital services with greater confidence.

### What the current prototype does

- **Multilingual conversations:** English, Kannada and Hindi, with voice and typed input.
- **Personalized business guidance:** Asks about funding needs, whether the business is new or existing, and the purpose of the funds. Reuses saved state and district details.
- **Scheme and funding discovery:** Offers a built-in scheme catalogue, official website links and optional OpenAI-powered search of official sources. Funding guidance can include loans and subsidy-linked opportunities; interest rates and approval depend on the lender and applicable scheme.
- **Document preparation:** Shows a checklist before users enter the demo application portal.
- **Voice-assisted form filling:** A floating assistant inside the sample portal captures answers, asks for confirmation and helps users review the completed form.
- **Saved progress:** Separate user accounts can save profile details and application drafts with consent; guests can explore the demo without signing up.
- **Optional speech integration:** Uses Sarvam when configured, with browser speech as a fallback and typing always available.

### Example journey

Madhavi Bhide wants to start an achar and papad business and needs ₹1 lakh. She describes her idea in her preferred language. JanSahaay asks a few questions about her funding needs and business, uses her saved location, and helps her explore relevant schemes and funding options. She then reviews the document checklist and tries the sample application with the floating voice assistant, confirming her answers before they are entered.

The current PWA demonstrates this journey using a clearly labelled demo scheme and sample portal. It does not submit real government applications.

## Run with Docker

Install Docker Desktop (Linux containers) or Docker Engine with Compose, then run from this folder:

```sh
docker compose up --build
```

Open **http://localhost:3000**. No API keys or cloud database credentials are required. First startup builds the app and applies database migrations automatically.

### Optional Docker environment settings

To enable live AI answers and Sarvam speech, copy `.env.example` to a file named **`.env`** in the same folder as `compose.yaml`, then enter your keys:

```env
PORT=3000
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-6.2-sol
SARVAM_API_KEY=your_sarvam_api_key
SARVAM_STT_MODEL=saaras:v4
SARVAM_TTS_MODEL=bulbul:v4-flash
SARVAM_SPEAKER=shubh_enhi_ads
```

Docker Compose automatically reads `.env` and passes these settings to the app. Replace the key placeholders with real keys only when enabling those providers; otherwise, leave the key values empty or skip creating `.env` entirely.

**Without API keys, the app still works:** it uses the built-in scheme catalogue and guidance, browser speech recognition and text-to-speech where supported, and typed input. Live web search requires an OpenAI key. Sarvam speech requires a Sarvam key, with browser speech available as a fallback. Each provider is optional and can be configured independently.

After adding or changing keys, apply the settings with:

```sh
docker compose up -d --force-recreate
```

Keep `.env` private and leave `.env.example` without real keys. `.env` is excluded from Git and Docker builds.

### Accounts and persistent data

The app has its own phone number and password signup/login. Names, state, district, consented profiles, saved application drafts and answer cache are stored in the local SQLite-backed D1 runtime. Phone numbers are not verified by SMS in this prototype. Passwords are typed, salted and hashed; session cookies are HTTP-only.

Database files persist in the `jansahaay-data` Docker volume across container restarts and rebuilds. `docker compose down` stops the app while retaining that volume. Removing the volume deletes saved accounts and drafts, so keep it when updating the app.

## Optional AI and speech APIs

Without keys, the app uses its built-in scheme catalogue and browser speech features where supported. Browser speech availability varies by browser, language and device; typing remains available. This is a fallback mode, not live web search.

To enable live providers, copy `.env.example` to `.env`:

```sh
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Add your keys locally:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Official-source web search and assistant responses; recent matching answers can come from the saved cache. |
| `OPENAI_MODEL` | Defaults to `gpt-6.2-sol`; use a model available to your API account that supports Responses web search. |
| `SARVAM_API_KEY` | Speech transcription and spoken replies; browser speech remains the fallback. |
| `SARVAM_STT_MODEL` | Defaults to `saaras:v4`. |
| `SARVAM_TTS_MODEL` | Defaults to `bulbul:v4-flash`. |
| `SARVAM_SPEAKER` | Defaults to `shubh_enhi_ads`. |
| `PORT` | Published host port, default `3000`. |

Then run `docker compose up -d --force-recreate`. Keys are read on the server, are not baked into the image, and must never be committed. `.env` is ignored by Git and Docker builds.

## Try the prototype

1. Choose English, Kannada or Hindi. Sign up or try guest mode.
2. Describe your business by voice or typing. The assistant asks about funding, business stage and purpose, reusing saved location details.
3. Explore scheme links and the clearly labelled demo business support scheme.
4. Open the demo, review its document checklist, and continue to the sample portal.
5. Use the floating assistant to speak, confirm and fill sample details, then review the form.

Direct demo entry: http://localhost:3000/?demo=portal

The portal is a demonstration: it does not send applications to a government service. The floating assistant operates inside this PWA. Cross-app Android assistance is future scope.

Microphone access requires localhost or HTTPS. Publish with HTTPS for remote users; a plain HTTP LAN address generally cannot use the microphone. Browser fallback speech may itself use the browser vendor's service; offline transcription is not guaranteed.

## Future scope: native Android app

The next phase is a native Android app with two connected experiences: a standalone assistant for discovering opportunities and preparing applications, and a floating assistant that helps users while they work in supported browsers and Android apps.

### How the floating assistant would work

1. **Start with a goal:** The user explains what they want to do, such as apply for business funding. JanSahaay helps them understand the options and prepare the required documents.
2. **Open a supported portal:** The user follows the relevant official link and enables the floating assistant through an explicit permission flow.
3. **Understand the current screen:** With user-enabled overlay and accessibility permissions, the planned assistant would use exposed screen labels and supported form controls to identify the current step and explain it in the selected language.
4. **Answer by voice or typing:** The assistant would ask one question at a time, read back important details and enter confirmed answers into supported fields. Saved profile details would be reused only with consent.
5. **Prepare documents:** The assistant would explain upload requirements and guide the user through selecting the appropriate document.
6. **Review and submit:** The assistant would read back the application, help the user correct mistakes and leave final submission under the user's control. Passwords and OTPs would remain manually entered.

Development would begin with one supported application workflow, then expand after testing permissions, form compatibility and reliability. An overlay alone would not provide access to every app or field; supported interactions would need validation on the target devices and portals.

### Further improvements

- **Limited offline support:** Plan to cache selected scheme summaries, document checklists and unfinished drafts so users can review saved information during connectivity gaps. Fresh searches and cloud speech would resume when a connection is available; offline speech would require separate device-level support and testing.
- **More Indian languages:** Expand language coverage and test regional accents with intended users.
- **Better document guidance:** Explain missing or incomplete information before users reach the submission step.
- **Pilot testing:** Start with a proposed pilot of 100 users across five Karnataka villages, measuring independent task completion, time taken, errors and user confidence. These are plans, not completed pilot results.

## Development and checks

Node.js 24 is recommended (minimum 22.13). Docker is the supported complete startup path.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm start
```

`npm start` initializes migrations and serves the built app on port 3000. For hot reload, run `npm run dev` after initializing the local database with `npm start` once, and stop the previous server first. Both use `.wrangler/state` for local data.

With the app running locally, test accounts, saved profiles, draft isolation and login:

```sh
# macOS / Linux
TEST_APP_URL=http://127.0.0.1:3000 npm run test:auth
```

```powershell
# Windows PowerShell
$env:TEST_APP_URL = 'http://127.0.0.1:3000'
npm run test:auth
```

This test creates synthetic accounts in the local database. Run it against development data.

## Deployment

Run JanSahaay on a Linux host with Docker and Docker Compose. Configure optional API keys in `.env`, enable HTTPS for microphone access, and route traffic to container port `3000`.

The Compose configuration stores accounts and saved drafts in a persistent database volume mounted at `/app/.wrangler/state`. Keep this volume across deployments and back it up regularly. The database runs locally inside the container; no cloud database account is required. The prototype supports one application instance using this volume.

The included GitHub Actions workflow builds and starts Docker without API keys, waits for the health check, and tests business logic, signup, profile storage and account isolation on pushes and pull requests.

Useful commands:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f
docker compose down
```

## Stack

React, TypeScript, Vinext/Vite, Tailwind, Drizzle, SQLite-backed local D1, Wrangler and Docker Compose. OpenAI and Sarvam are optional external API providers, independent of hosting.
