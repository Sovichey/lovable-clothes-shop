# Fashion Haven

A clothing shop frontend built with Next.js. This is my personal project from my second year, where I practiced building a complete, responsive shopping experience with React and modern styling tools.

## Live demo

Visit the deployed storefront: [Fashion Haven](https://lovable-clothes-shop.vercel.app/)

## About the project

Fashion Haven is a frontend-only fashion storefront for browsing clothing and accessories. It includes product listings, category pages, product detail pages, a cart, a wishlist, and supporting store pages. Product data is currently stored locally in the project; there is no backend or live checkout.

## Features

- Responsive storefront layout with hero and category sections
- Browse products by category and open product detail pages
- Product sizes, colors, pricing, and sale labels
- Add items to a cart and manage saved products in a wishlist
- Search, filtering, sorting, and pagination on product listings
- Informational pages for shipping, returns, FAQ, and more

## Built with

- [Next.js](https://nextjs.org/) 14 and React 18
- TypeScript
- Tailwind CSS
- Radix UI
- Lucide React

## Run locally

You need Node.js and npm installed.

```bash
git clone https://github.com/Sovichey/lovable-clothes-shop.git
cd lovable-clothes-shop
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |

## Project structure

```text
app/          Pages and routes
components/   Shared layout, product, section, and UI components
lib/data/     Local product catalog
lib/context/  Cart and wishlist state
public/       Product, category, and storefront images
```

## Project note

This project is for learning and portfolio purposes. It demonstrates frontend UI and local client-side interactions; it does not connect to a product database, payment provider, or order management service.
