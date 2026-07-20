# Recomendate - Project Context

## Overview
**Recomendate** is an application similar to Letterboxd, but designed to remove the "snob" aspect of movie reviews and make them fun and personal again. The core mechanic is a massive "linked list" of recommendations: when someone recommends a movie/series to you, you watch it, and then you **MUST** recommend it to someone else. This humanizes movies and creates chains of personal connections through film.

## Tech Stack
- **Frontend**: React Native (with Expo)
- **Backend**: ASP.NET Core
- **Authentication**: Supabase
- **Database**: PostgreSQL
- **Infrastructure**: Docker (Nginx reverse proxy, containerized server and frontend)
- **External Data**: The Movie Database (TMDB) API for fetching movies and series data.

## UI/UX & Screens Architecture
- **Pantalla 5 - Mis Listas**: A dedicated screen where the user manages their own movies. Includes sections for "Pendientes" (to watch), "Vistas" (watched), and "Recomendadas por mí". Uses a 3-column poster grid.
- **Pantalla 6 - Perfil (Propio)**: Focused strictly on user identity and settings. Displays user photo, biography, follower/following counts (static text for MVP), and buttons to Edit Profile or Logout. It does *not* contain personal movie lists.
- **Pantalla 6 - Perfil (Público/Otros)**: When visiting another user's profile. Displays their identity header and a 3-column grid "vitrina" of the public recommendations they have made. Tapping a poster opens a fast Bottom Sheet modal to see details and quickly add it to your own lists.

## Core Mechanics & Features
- **User Profiles**: Contains standard info (name, username, biography, profile picture).
- **Recommendations**: Users recommend TMDB content to their followers or specific recipients. A comment (10-500 characters) is required, forcing genuine interaction.
- **Watchlists**: Users maintain lists of movies (`pendiente` or `vista`). These are often populated from received recommendations.
- **Social Graph**: Users can follow others. 
- **Notifications**: Users get notified for new followers, received recommendations, comments, and interests.

## Database Entities (Reference)
- `usuarios`: Core user details and auth reference.
- `seguidores`: Follower/following connections.
- `recomendaciones`: Recommendations made by users.
- `recomendaciones_destinatarios`: Target users for specific recommendations.
- `listas_usuarios`: Personal movie/series lists (pending/watched).
- `comentarios` & `intereses_recomendaciones`: Engagement on recommendations.
- `notificaciones`: In-app alerts.
