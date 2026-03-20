# Eid Salami Hub (MERN + Three.js)

A unique Eid Ul Fitr salami project with:
- Three.js animated crescent moon hero
- React-based premium UI for bKash, Nagad, and bank details
- One-click copy for payment details
- Eid countdown timer
- Private salami form that sends submissions to your email inbox

## 1) Configure environment

1. Copy `.env.example` to `.env`
2. Fill in your real details:
   - `OWNER_NAME`, `OWNER_CITY`
  - `OWNER_EMAIL` (recipient email)
   - `BKASH_NUMBER`, `NAGAD_NUMBER`
   - `BANK_*` fields
  - SMTP values (`SMTP_SERVICE` or `SMTP_HOST` + `SMTP_PORT`, plus `SMTP_USER` and `SMTP_PASS`)
   - `MONGO_URI` for persistent wish storage

## 2) Install dependencies

From project root:

```bash
npm install
npm install --prefix client
```

## Gmail SMTP quick setup

1. Turn on 2-Step Verification for your Gmail account.
2. Create an App Password from Google Account -> Security -> App passwords.
3. Put that 16-character app password into `SMTP_PASS` in `.env`.
4. Ensure these values are set in `.env`:
  - `SMTP_SERVICE=gmail`
  - `SMTP_USER=your_gmail@gmail.com`
  - `SMTP_FROM=your_gmail@gmail.com`
5. Restart the server after updating `.env`.

## 3) Start development mode

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## 4) Production build

```bash
npm run build
npm start
```

The backend serves the built frontend from `client/dist`.

## API

- `GET /api/details` -> owner and payment details from env
- `GET /api/wishes` -> latest Eid wishes
- `POST /api/wishes` -> add a wish

POST payload example:

```json
{
  "name": "Rahim",
  "amount": 500,
  "paymentMethod": "bKash",
  "message": "Eid Mubarak!"
}
```
