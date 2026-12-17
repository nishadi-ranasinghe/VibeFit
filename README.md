# VibeFit — AI Fashion & Personal Styling Platform

A responsive full-stack portfolio project for men, women and unisex styling. Users choose a destination, preferred style and main clothing colour to receive outfit, footwear, accessory, hairstyle/grooming and makeup inspiration. A colour matching engine recommends complementary colours.
vibefit link - file:///C:/Users/Nipuni/OneDrive/Desktop/UOV/p2/VibeFit_Full_Project/public/index.html
## Included
- Responsive editorial-style landing page
- Men / Women / Unisex styling choices
- Destination and style selection
- Main garment colour selector and matching colour palette
- Recommendation API
- Outfit, footwear, accessories, hairstyle and beauty/grooming suggestions
- Optional MySQL storage for saved style boards
- Photo upload interface for virtual try-on
- Server-side try-on integration endpoint scaffold
- File type and size checks on uploaded images

## Important: AI virtual try-on status
The virtual try-on interface and secure backend upload endpoint are included. **Actual AI-generated try-on images are not enabled out of the box.** A real try-on model requires an account and API from a supported virtual try-on provider. Provider APIs have different payload formats and async job workflows; this project deliberately does not invent an endpoint or claim to generate images without a working provider adapter.

To enable real try-on:
1. Select a commercial or hosted virtual try-on provider that permits your intended use.
2. Follow its current official API documentation.
3. Add its endpoint and API key to `.env` on the server only.
4. Implement the provider-specific request, job polling and result retrieval in the `/api/tryon` handler in `server.js`.
5. Return a verified result URL and display it in the frontend.
Never put secret API keys in `public/app.js` or commit `.env` to GitHub.

## Requirements
- Node.js 18+
- MySQL 8+ (optional for styling recommendations; required for saved-look persistence)

## Run locally
1. Extract the ZIP and open the folder in VS Code.
2. Copy `.env.example` to `.env`.
3. Set MySQL details if you want database persistence.
4. Run `database/schema.sql` in MySQL Workbench.
5. In terminal:

```bash
npm install
npm start
```

6. Open http://localhost:5000

The recommendation finder works without MySQL. Saving looks requires a configured MySQL database.

## Database
`database/schema.sql` creates:
- `saved_looks`
- `tryon_jobs` (reserved for provider job tracking)

## API
- `GET /api/health`
- `POST /api/recommend`
- `POST /api/looks`
- `GET /api/looks/:sessionId`
- `POST /api/tryon` (multipart: `personImage`, `garmentDescription`, `sessionId`)

## Privacy and production notes
- Ask permission before uploading or processing anyone's photo.
- Provide a clear photo deletion and retention policy.
- Add authentication and per-user access control before public deployment.
- Restrict uploaded file access and add malware scanning for production.
- Use HTTPS, rate limiting, monitoring and secure secret management.
- Current demo stores uploads in `uploads/`; configure deletion and storage policies before deployment.
- Recommendations are style inspiration, not professional medical or dermatological advice.

## Portfolio description
**VibeFit — AI Fashion & Personal Styling Platform:** Developed a responsive full-stack styling application that recommends destination-aware outfits, colour combinations, hairstyles and grooming/makeup ideas for men and women. Built a colour coordination engine and a virtual try-on upload workflow with a provider-ready backend integration using Node.js, Express and optional MySQL persistence.
