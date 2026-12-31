# TruckTrack

**Real-time truck tracking and dispatch for small transport companies.**

Small transport companies often dispatch trucks by phone and WhatsApp: dispatchers don't know where a truck is, customers keep calling to ask when their goods will arrive, and nobody notices speeding until something goes wrong. TruckTrack replaces that with one system:

- Dispatchers manage trucks, customers and delivery zones, and plan trips with ordered stops.
- Drivers see their trips on a phone-friendly page and start them; the truck's position is sent every few seconds.
- Dispatchers watch every moving truck on a live map that updates without refreshing.
- The system raises alerts automatically: speeding and entering a restricted zone.
- Each trip has a public tracking link the customer can open without logging in.
- Drivers close each delivery with a proof of delivery (photo and receiver name).
- Admins see a dashboard of trips, on-time rate and alerts, and export trip reports.

Final project of **Group 3** at Dalil Academy, supervised by **Bayan Alhassoun**.

---

## Screenshots

|                                                                        |                                                                              |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![Home page](docs/screenshots/01-home.png)                             | ![Login](docs/screenshots/02-login.png)                                      |
| **Home page**: the public site                                         | **Login** for every role                                                     |
| ![Admin dashboard](docs/screenshots/03-admin-dashboard.png)            | ![Live map](docs/screenshots/04-live-map.png)                                |
| **Admin dashboard**: KPI cards and charts                              | **Live map**: trucks, zones and alerts in real time                          |
| ![Trips](docs/screenshots/05-trips.png)                                | ![Trip details](docs/screenshots/06-trip-details.png)                        |
| **Trips**: filters, paging and export                                  | **Trip details**: stops, route, alerts and replay                            |
| ![Alerts](docs/screenshots/07-alerts.png)                              | ![Public tracking](docs/screenshots/08-public-tracking.png)                  |
| **Alerts**: open alerts and resolving them                             | **Public tracking link** for the customer                                    |
| ![Driver trips on mobile](docs/screenshots/09-driver-trips-mobile.png) | ![Driver delivery on mobile](docs/screenshots/10-driver-delivery-mobile.png) |
| **Driver**: My trips on a phone                                        | **Driver**: proof of delivery on a phone                                     |

Database diagram: [docs/erd.png](docs/erd.png)

---

## Team

| Member            | Role        | Main work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Murad Dabbous** | Team leader | **Backend:** User, Role, Trip and TripStop entities, exception handling, JWT login (FR-02), trucks CRUD (FR-07), truck and driver assignment (FR-11), trip close and cancel (5.1), in-app notifications (FR-24), seed data, ERD and `appsettings.Example.json`. **Frontend:** Angular setup and templates, token storage and interceptor (FR-03), account creation page (FR-01), route guards (FR-04), live map (FR-18) with zone circles and alert markers, dashboard KPI cards (FR-25), trip actions on the trip page, brief fixes. **Extra:** live location from the driver's phone                                      |
| **Suhaib Smadi**  | Team member | **Backend:** app settings and EF Core setup, `AppDbContext` and seeding, ERD and initial migration, account creation and first-login password change (FR-01), server-side lists (FR-09), trip list (FR-13), location pings with SignalR (FR-17), stop arrival by radius (FR-19), chart data (FR-26). **Frontend:** trucks page (FR-07), assign and dispatch (FR-11, FR-12), navbar notifications with unread counter (FR-24), dashboard charts (FR-26). **Extra:** audit log                                                                                                                                                |
| **Ayat Hassan**   | Team member | **Backend:** Customer and Zone entities, Role, Customer and Notification configurations, profile (FR-05), trip creation (FR-10), driver trips and start (FR-15), automatic alerts (FR-21), public tracking link (FR-23), trip report export (FR-28). **Frontend:** login page (FR-02), profile page (FR-05), users management (FR-06), proof of delivery (FR-20), driver dashboard (FR-27), trip edit, home page and driver pages design, toast notifications, admin and dispatcher pages redesign (shared styles, confirm dialogs, popups for new user and export, paging on alerts, live map trip panel), app screenshots |
| **Taqwa Rababah** | Team member | **Backend:** Truck and LocationPing entities, Zone, Truck and Alert configurations, customers and zones (FR-08), trip page data (FR-14), proof of delivery (FR-20), live snapshot and alerts list, driver dashboard (FR-27), seed data fixes. **Frontend:** public tracking page (FR-23), driver "My trips" (FR-15), alerts on the live map (FR-21), alerts page (FR-22), lists with pagination, search, filters and sorting (FR-09), About page. **Docs:** README                                                                                                                                                          |
| **Rand Ghannam**  | Team member | **Backend:** Alert and Notification entities, Trip, TripStop and LocationPing configurations, user management (FR-06), trip dispatch (FR-12), GPS simulator (FR-16), alert acknowledge and resolve (FR-22), dashboard KPIs (FR-25). **Frontend:** customers and zones (FR-08), trip creation (FR-10), trip list (FR-13), trip details page (FR-14), trip report export (FR-28), Contact page. **Extra:** trip replay                                                                                                                                                                                                        |

---

## Features

### Roles

| Role           | Can do                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**      | Manage users and roles, plus everything a dispatcher can do; audit log                                                          |
| **Dispatcher** | Manage trucks, customers and zones; plan, assign, dispatch, cancel and close trips; live map; handle alerts; dashboard; reports |
| **Driver**     | See own trips, start a trip, send location, record proof of delivery; personal dashboard                                        |
| **Customer**   | No account: follows one trip through its public tracking link                                                                   |

Roles are enforced on the API, not only by hiding buttons in Angular.

### Main features

- **Accounts:** admin-created accounts with a temporary password (changed at first login), JWT login, profile with photo, deactivation.
- **Trucks, customers and zones:** CRUD with server-side pagination, search, filters and sorting; zones picked on a map with their radius.
- **Trips:** ordered stops, assign a truck and driver (no double booking), dispatch, cancel with a reason, close; full lifecycle enforced in the service layer.
- **Live tracking:** GPS pings saved and pushed with **SignalR**; live map of all trucks in transit; stops marked as arrived automatically (Haversine distance).
- **Alerts:** speeding (above 90 km/h) and restricted-zone alerts, created automatically and shown on the live map; acknowledge and resolve with a note.
- **Public tracking link:** random token, shows status, stops, last position and ETA; expires 24 hours after the trip is completed.
- **Notifications:** in-app notifications with an unread counter and toasts; emails to the customer when the trip starts (with the tracking link) and when it is delivered.
- **Dashboard and reports:** 4 KPI cards, trips completed per day and alerts by type charts, driver dashboard, trip report export.

### Extra features

- **Audit log:** records who did what and when (trip create, assign, cancel, alert resolution, role changes, deactivation, customer and zone changes); admin page with filters and pagination.
- **Trip replay:** on a completed trip, press Play to watch the truck move along its saved pings, with a time slider, the speed at each moment and alerts on the timeline.
- **Live location from the driver's phone:** the driver's trip page sends the phone's real position every 10 seconds through the browser Geolocation API, using the same endpoint as the GPS simulator.

---

## Technologies

| Area      | Technology                                                                               |
| --------- | ---------------------------------------------------------------------------------------- |
| Frontend  | Angular 22 (standalone components, signals), Bootstrap 5, Leaflet, ng2-charts / Chart.js |
| Backend   | ASP.NET Core Web API (.NET 10), Entity Framework Core (Code First, migrations), SignalR  |
| Database  | PostgreSQL (Npgsql)                                                                      |
| Security  | JWT authentication, BCrypt password hashing, role-based authorization                    |
| Email     | MailKit, with smtp4dev as the test inbox                                                 |
| GPS       | A small .NET console app (GPS simulator)                                                 |
| Templates | Logis by BootstrapMade (public site), AdminKit (dashboard)                               |

### Project structure

```
backend/
  TruckTrack.API            Controllers, SignalR hub, middleware, Program.cs
  TruckTrack.Core           Entities, DTOs, interfaces, mappings
  TruckTrack.Infra          DbContext, configurations, migrations, repositories, services, seed data
  TruckTrack.GpsSimulator   Console app that sends GPS pings along prepared routes
frontend/                   Angular app (public site, admin/dispatcher area, driver pages)
docs/                       ERD and screenshots
```

---

## Getting started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (LTS) and the Angular CLI: `npm install -g @angular/cli`
- [PostgreSQL](https://www.postgresql.org/download/) (and optionally pgAdmin)
- [smtp4dev](https://github.com/rnwood/smtp4dev) for test emails: `dotnet tool install -g Rnwood.Smtp4dev`
- EF Core tools, for the database step from the command line: `dotnet tool install -g dotnet-ef` (not needed if you use Visual Studio's Package Manager Console)

### 1. Clone

```
git clone https://github.com/murad-shadeh/trucktrack-03.git
cd trucktrack-03
```

### 2. Secrets

Secrets are **not** in the repository. `backend/TruckTrack.API/appsettings.Example.json` shows which settings are needed. Set the real values with **user secrets**, from `backend/TruckTrack.API`:

```
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=TruckTrackDB;Username=postgres;Password=<your password>"
dotnet user-secrets set "Jwt:Key" "<a long random string, at least 32 characters>"
```

| Setting                                            | Where              | Notes                                   |
| -------------------------------------------------- | ------------------ | --------------------------------------- |
| `ConnectionStrings:DefaultConnection`              | user secrets       | your PostgreSQL connection              |
| `Jwt:Key`                                          | user secrets       | signing key for the tokens              |
| `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiresInHours` | `appsettings.json` | already set                             |
| `Email:*`                                          | `appsettings.json` | set for smtp4dev (`localhost`, port 25) |

### 3. Database

From the repository root:

```
dotnet ef database update --project backend/TruckTrack.Infra --startup-project backend/TruckTrack.API
```

(or `Update-Database` in the Visual Studio Package Manager Console, with **TruckTrack.Infra** as the default project).

The **seed data loads on the first run** of the API: users for each role, 6 trucks, 4 customers, 10 zones and 60 trips across all statuses over the last 30 days, with pings, alerts and audit entries.

### 4. Backend

```
cd backend/TruckTrack.API
dotnet run --launch-profile https
```

- API and Swagger: https://localhost:7025/index.html (use **Authorize** with a token from `POST /api/Auth/login`)

### 5. Test inbox

```
smtp4dev
```

- Inbox: http://localhost:5000

### 6. Frontend

```
cd frontend
npm install
ng serve -o
```

- App: http://localhost:4200

### 7. GPS simulator

The simulator plays the role of the truck's GPS tracker (FR-16). With the API running, start a trip as a driver, then:

```
cd backend/TruckTrack.GpsSimulator
dotnet run
```

Log in with the driver's email and password, pick the In Transit trip and a route (speeding or restricted zone). The truck moves on the live map.

---

## Demo logins

All demo accounts use the password **`Demo123!`**.

| Role       | Email                                                        |
| ---------- | ------------------------------------------------------------ |
| Admin      | `admin@trucktrack.demo`                                      |
| Dispatcher | `dispatcher1@trucktrack.demo`, `dispatcher2@trucktrack.demo` |
| Driver     | `driver1@trucktrack.demo` … `driver6@trucktrack.demo`        |

---

## Demo journey

1. A dispatcher plans a trip for a customer with two delivery stops and assigns a truck and driver, then dispatches it.
2. The driver starts it from **My trips**.
3. The GPS simulator (or the driver's phone) moves the truck on the live map.
4. A speeding alert appears and is resolved.
5. The customer opens the tracking link (from the email in smtp4dev).
6. The driver records proof of delivery at each stop, and the trip becomes **Delivered**.
