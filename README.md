# OsunGist Frontend

This frontend was built as a modern, responsive news and community blogging platform for Osun State. It was achieved with Next.js, React, TypeScript, Tailwind CSS, and a set of modern UI and data tools that make the experience fast, interactive, and easy to maintain.

## Overview

The frontend provides a complete digital experience for readers, writers, and administrators. Visitors can browse breaking news, read featured stories, explore categories, subscribe to newsletters, and engage with community blog posts. Logged-in users can create, edit, and manage content, view notifications, visit writer profiles, and access personalized settings.

## What the frontend includes

- A polished landing page with featured articles, breaking news, latest stories, category discovery, and community blogs
- A dedicated news and article browsing experience with category-based filtering and search
- A rich content editor for writing and updating blog posts with headings, lists, quotes, links, images, and alignment controls
- Authentication and account flows for login, registration, password recovery, email verification, and profile management
- Writer and user profile pages with personalized content views
- Notification support, real-time chat popup integration, and toast-based feedback for user actions
- Responsive navigation for both desktop and mobile users, including a searchable menu system

## How the frontend was built

### 1. Core framework and styling

The project was built on Next.js 16 with the App Router, React 19, and TypeScript. This gives the frontend a strong structure for routing, server/client component handling, and scalable page organization. Tailwind CSS was used to create a clean and consistent visual system with custom theme colors, spacing, and responsive components.

### 2. Component-driven UI architecture

The interface is organized around reusable components under the components folder. Layout elements such as the navbar and footer provide consistent navigation across the site, while shared UI pieces handle article cards, blog cards, labels, and editorial sections. The design is built to feel like a full modern news product rather than a simple static website.

### 3. Data fetching and state management

The frontend uses TanStack Query for data fetching and caching. Custom hooks in the hooks folder wrap API requests for articles, blogs, categories, notifications, and newsletter subscriptions. This keeps the UI logic clean and improves performance by reducing unnecessary refetches.

### 4. Authentication and protected experience

User sessions are managed through an authentication context that handles login, registration, token storage, session rehydration, and logout. The context also guards access to user-specific features and integrates with Firebase messaging registration when a user is logged in.

### 5. Rich content editing

Blog and article creation uses a TipTap-powered editor. It supports formatting tools such as bold, italic, underline, headings, lists, blockquotes, links, images, and alignment. The editor also includes word and character counters, which makes the writing experience more professional and user-friendly.

### 6. Real-time interaction and feedback

The UI includes toast notifications, a notification center, and a chat popup experience. These features help create a more interactive frontend that feels alive and connected to user activity.

## Main project structure

- src/app: route-based pages such as home, news, blogs, login, register, profile, settings, and contact
- src/components: reusable UI, shared cards, layout components, editor, and chat UI
- src/context: authentication state and session behavior
- src/hooks: data hooks for articles, blogs, categories, notifications, and subscriptions
- src/lib: API helpers, providers, Firebase integration, and utility functions
- src/types: shared TypeScript types for users, articles, blogs, and app data

## Main technologies used

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- TanStack Query
- TipTap rich text editor
- Firebase Messaging
- Socket.IO client
- React Hot Toast
- Lucide React icons

## How to run the frontend locally

1. Install dependencies
   ```bash
   npm install
   ```

2. Start the development server
   ```bash
   npm run dev
   ```

3. Open the project in your browser at the local Next.js address.

## Preview

A visual preview of the app is available in the public assets folder:

![Blog app preview](public/blog-app.png)
