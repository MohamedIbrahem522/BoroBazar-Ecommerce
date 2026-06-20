# BoroBazar — E-Commerce Backend API

A RESTful backend API for an e-commerce platform, built with **Node.js**, **Express.js**, and **MongoDB**. Handles authentication, product & category management, and file uploads with a clean, modular, production-style architecture.

> 🔧 **Note for Mohamed:** I wrote this README based on the feature set described in your CV (auth, authorization, product/category management, file upload, REST APIs). Adjust the endpoint table, folder structure, and env variables below so they match your actual code exactly — accuracy here matters more than polish, since a recruiter who clones the repo will check.

---

## ✨ Features

- 🔐 **Authentication** — JWT-based register/login with hashed passwords (bcrypt)
- 🛂 **Authorization** — Role-based access control (e.g., admin vs. customer)
- 🛍️ **Product Management** — Full CRUD for products, with pagination & filtering
- 🗂️ **Category Management** — Create, update, and organize product categories
- 📁 **File Uploads** — Image uploads handled via Multer
- 🧱 **Modular Architecture** — Clear separation of routes, controllers, models, and middleware
- ⚠️ **Centralized Error Handling** — Consistent error responses across the API

---

## 🛠️ Tech Stack

| Layer          | Technology              |
|----------------|--------------------------|
| Runtime        | Node.js                 |
| Framework      | Express.js               |
| Database       | MongoDB + Mongoose       |
| Auth           | JWT (jsonwebtoken)       |
| File Upload    | Multer                  |
| Password Hash  | bcrypt                  |

---

## 📂 Project Structure

```
borobazar/
├── controllers/        # Request handlers (business logic)
│   ├── auth.controller.js
│   ├── product.controller.js
│   └── category.controller.js
├── models/              # Mongoose schemas
│   ├── User.js
│   ├── Product.js
│   └── Category.js
├── routes/              # API route definitions
│   ├── auth.routes.js
│   ├── product.routes.js
│   └── category.routes.js
├── middleware/          # Auth guards, error handling, upload config
│   ├── auth.middleware.js
│   └── upload.middleware.js
├── uploads/             # Uploaded product images
├── config/              # DB connection, environment config
├── .env.example
├── server.js
└── package.json
```

> Update this tree to reflect your real folder names if they differ.

---

## 📡 API Endpoints

### Auth
| Method | Endpoint              | Description           | Access |
|--------|------------------------|------------------------|--------|
| POST   | `/api/auth/register`   | Register a new user   | Public |
| POST   | `/api/auth/login`      | Login & receive JWT    | Public |

### Products
| Method | Endpoint                | Description                  | Access       |
|--------|--------------------------|-------------------------------|---------------|
| GET    | `/api/products`          | List all products (paginated) | Public        |
| GET    | `/api/products/:id`      | Get a single product          | Public        |
| POST   | `/api/products`          | Create a product (with image) | Admin         |
| PUT    | `/api/products/:id`      | Update a product              | Admin         |
| DELETE | `/api/products/:id`      | Delete a product              | Admin         |

### Categories
| Method | Endpoint                  | Description           | Access  |
|--------|-----------------------------|------------------------|---------|
| GET    | `/api/categories`           | List all categories    | Public  |
| POST   | `/api/categories`           | Create a category      | Admin   |
| PUT    | `/api/categories/:id`       | Update a category      | Admin   |
| DELETE | `/api/categories/:id`       | Delete a category      | Admin   |

> ⚠️ Replace this table with your **actual** routes — copy them straight from your `routes/` files.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/MohamedIbrahem522/BoroBazar.git
cd BoroBazar

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# then fill in the values below

# 4. Run the server
npm run dev
```

### Environment Variables

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

---

## 🧪 Testing the API

A Postman collection is available at [`/docs/BoroBazar.postman_collection.json`](#) — import it to test all endpoints quickly.

> If you don't have one yet, exporting your Postman collection and committing it here is a quick win — it shows recruiters you document your work properly.

---

## 🗺️ Roadmap / Future Improvements

- [ ] Add order & cart management
- [ ] Integrate payment gateway (Stripe/Paymob)
- [ ] Add unit & integration tests (Jest/Supertest)
- [ ] API rate limiting & request validation (Joi/Zod)
- [ ] Swagger/OpenAPI documentation

---

## 👤 Author

**Mohamed Ibrahem**
Full-Stack Developer (MERN)
[LinkedIn](https://www.linkedin.com/in/mohamed-ibrahem-63446322a) · [GitHub](https://github.com/MohamedIbrahem522) · [Portfolio](https://my-portfolio-gamma-five-35.vercel.app/)
