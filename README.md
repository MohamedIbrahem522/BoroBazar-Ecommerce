# BoroBazar - E-Commerce API

The backend for an e-commerce platform: Node.js, Express and MongoDB (Mongoose). There is no front-end in this repo, so nothing here can be shown as a website; it needs a MongoDB instance and an HTTP client (or a Swagger/Postman collection) to use.

I built the category module and worked across the rest of the API.

## Endpoints

- `GET /` - health banner: `{"success": true, "message": "Boro Bazar API Running"}`.
- `/api/auth` - signup, login, refresh token, forgot password, verify OTP, reset password, verify email, Google sign-in, logout, profile, change password.
- `/api/categories` - list, create, update, delete (protected routes need a JWT).
- `/api/products`, `/api/users`, `/api/reviews`, `/api/orders` - product, user, review and order routes.
- Middleware: helmet, CORS, rate limiting, mongo-sanitize, JWT auth, central error handler.
- Uploads go to Cloudinary; email goes through SendGrid, SMTP or the console depending on `EMAIL_PROVIDER`.

## Run it locally

```bash
npm install
# .env
#   MONGO_URI=mongodb://localhost:27017/boro_bazar
#   JWT_SECRET=<any long string>
#   JWT_REFRESH_SECRET=<another long string>
#   EMAIL_PROVIDER=console
npm start
```

The server refuses to start without `JWT_SECRET` and `JWT_REFRESH_SECRET`, and it needs a reachable MongoDB - there is no in-memory fallback.

## Notes

- Import paths were written for a case-insensitive filesystem; I fixed the ones that broke on Linux (`auth/` -> `Auth/`, `hello.services.js` -> `hello.service.js`) so the server starts on any machine.
- The repo is not deployed anywhere public.

Author: Mohamed Ibrahem - [LinkedIn](https://linkedin.com/in/mohamed-ibrahem-eg) · [GitHub](https://github.com/MohamedIbrahem522) · [Portfolio](https://my-portfolio-gamma-five-35.vercel.app/)
