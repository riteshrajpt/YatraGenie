# YatraGenie Client (Frontend)

## Project Overview
This repository contains the **YatraGenie Client**, the primary frontend interface for the YatraGenie Travel ERP ecosystem. It is a modern React application built on Vite and TypeScript, designed to provide a premium booking experience for travel services.

- **Status:** Source code successfully pulled and initialized.
- **Backend API:** [https://yatragenieapi-ritesh.azurewebsites.net/](https://yatragenieapi-ritesh.azurewebsites.net/)
- **Primary Domain:** Travel & Logistics ERP.

## Tech Stack
- **Framework:** [React 19](https://react.dev/) (TypeScript)
- **Build System:** [Vite 7](https://vitejs.dev/)
- **State Management:** [@reduxjs/toolkit](https://redux-toolkit.js.org/) & [react-redux](https://react-redux.js.org/)
- **Routing:** [React Router DOM 7](https://reactrouter.com/en/main)
- **API Client:** [Axios](https://axios-http.com/)
- **Styling:** CSS-in-JS/App.css (Note: Tailwind integration mentioned in backend blueprint should be verified).
- **UI Components:** [Lucide-React](https://lucide.dev/) for icons, [React-Toastify](https://fkhadra.github.io/react-toastify/) for notifications.

## Project Structure
- `src/api`: Axios instances and API services.
- `src/components`: Reusable UI components.
- `src/pages`: Top-level page components and routing.
- `src/store`: Redux slices and store configuration.
- `src/styles`: Global styles and themes.
- `src/types`: TypeScript interfaces and type definitions.

## Key Commands
- `npm install`: Install dependencies.
- `npm run dev`: Start the local development server.
- `npm run build`: Build for production.
- `npm run lint`: Run ESLint checks.

## Development Conventions
- **Feature-Based Redux:** Keep Redux logic organized by feature in `src/store`.
- **Type Safety:** Use the interfaces defined in `src/types` for all API responses and component props.
- **Styling:** Follow the existing patterns in `src/styles`. Ensure a consistent, high-end travel UI as per the project vision.

---
*Updated on 2026-02-27 based on the latest source code from riteshrajpt/YatraGenieFrontend.*


--Verified Git Configuration: r.sritesh799@gmail.com--
