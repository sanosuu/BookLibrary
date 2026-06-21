# BookLibrary

Εφαρμογή διαχείρισης βιβλιοθήκης βιβλίων — REST API σε **.NET 8** και frontend σε **Angular 22**.

> Η άσκηση ζητούσε αρχικά μια εφαρμογή "Task Tracker". Λόγω γενικότητας του προαναφερθέντως θεώρησα πως μια εφαρμογή BookLibrary θα ηταν πιο εύκολη ως προς την κατανόηση και διεκπερέωση της.

## Τεχνολογίες

- **Backend:** ASP.NET Core 8 Web API, Entity Framework Core 8, SQLite, JWT Authentication
- **Frontend:** Angular 22 (NgModule-based), Reactive Forms, RxJS
- **Bonus:** Swagger/OpenAPI, Docker, JWT Auth, Material Symbols icons

## Πώς τρέχει η εφαρμογή

### Backend

cd backend
dotnet restore
dotnet ef database update
dotnet run

Το API τρέχει στο http://localhost:5246. Swagger UI διαθέσιμο στο http://localhost:5246/swagger.

### Frontend

cd frontend
npm install
ng serve

Η εφαρμογή τρέχει στο http://localhost:4200.

### Εναλλακτικά: Docker

docker compose up --build

Σηκώνει backend + frontend μαζί. Σημείωση: δεν δοκιμάστηκε live λόγω έλλειψης Docker Desktop στο περιβάλλον ανάπτυξης.

### Δοκιμαστικός χρήστης (JWT login)
Username: admin
Password: admin123

(Hardcoded για σκοπούς demo.)

BookLibrary/

├── backend/          .NET 8 Web API

│   ├── Models/       Book, BookStatus, BookGenre

│   ├── Data/         AppDbContext (EF Core)

│   ├── DTOs/         BookDto, CreateBookDto, UpdateBookDto, LoginDto

│   ├── Controllers/  BooksController, AuthController

│   └── Migrations/

└── frontend/         Angular 22

└── src/app/

├── models/       TypeScript interfaces

├── services/     BookService, AuthService, AuthInterceptor, ToastService, ConfirmService

├── pipes/         SplitCamelCasePipe

└── components/

├── book-list/      Λίστα, filters, sort, bulk actions, στατιστικά

├── book-form/      Δημιουργία/επεξεργασία

├── login/          Σύνδεση χρήστη

├── toast/          Notifications

└── confirm-dialog/ Custom confirmation modal

## Τι ολοκληρώθηκε

**(Backend):**
- ASP.NET Core Web API με 5 endpoints (GET all + filter, GET by id, POST, PUT, DELETE)
- Entity Framework Core με SQLite, migrations
- DTOs (δεν εκθέτονται entities απευθείας)
- Validation (Data Annotations + custom cross-field validation μέσω `IValidatableObject`)
- Σωστά HTTP status codes (200, 201, 204, 400, 401, 404)
- CORS

**(Frontend):**
- Λίστα βιβλίων (table & grid view)
- Δημιουργία/Επεξεργασία με Reactive Forms + validation
- Διαγραφή με "undo" (αντί για native confirm)
- Φιλτράρισμα ανά status (clickable στατιστικά) και genre
- HttpClient μέσα σε dedicated service
- TypeScript interfaces, καθαρή δομή
- Χειρισμός σφαλμάτων (toast notifications)

**Bonus που υλοποιήθηκαν:**
- Swagger/OpenAPI documentation (με JWT Authorize button)
- Sorting (clickable headers με ▲▼ ένδειξη)
- Search (live, ανά τίτλο)
- Docker (αρχεία έτοιμα, δεν δοκιμάστηκε live)
- **JWT Authentication** — login, logout, protected management endpoints (POST/PUT/DELETE), αυτόματο logout σε 401/λήξη token
- Επιπλέον (πέρα από τα ζητούμενα bonus): cover images, grid/table view toggle, modals, bulk actions (μαζική επιστροφή/δανεισμός/κράτηση με multi-select στο grid), custom toast/confirm dialogs, πλήρες UI polish (custom θέμα, animations, gradient header, background pattern)

Pagination, Unit Testing δεν υπολοποίηθηκαν λόγω έλλειψης γνώσεων και χρόνου.

## Παραδοχές & τι θα έκανα διαφορετικά με περισσότερο χρόνο

- Δεν υπάρχουν **Angular Route Guards** με την παραδοσιακή έννοια — η εφαρμογή είναι single-page χωρίς Angular Router (`--routing=false`), οπότε η "προστασία" γίνεται με απόκρυψη UI στοιχείων (component-level), όχι routing-level guards. Λειτουργικά ισοδύναμο για αυτό το μέγεθος εφαρμογής.
- Το **DueDate** επιτρέπεται μόνο όταν η κατάσταση είναι "CheckedOut" (υποχρεωτικό) — απαγορεύεται για "Available". Δεν ζητείται ρητά στην εκφώνηση, αλλά κρίθηκε λογικό για ακεραιότητα δεδομένων· validation σε **και** στα δύο layers.
- Το **bulk update** γίνεται με πολλαπλά μεμονωμένα PUT requests, όχι ειδικό batch endpoint.
- Search/filter/sort γίνονται **client-side**.
- Το CSS styling είναι custom (χωρίς framework όπως Tailwind/Bootstrap).

## Ιδέες για μελλοντική επέκταση

- Greek/English localization (i18n)
- Dark mode
- Pagination με server-side search/sort/filter
- Highlight αναζήτησης στα αποτελέσματα
- Responsive βελτιστοποίηση για κινητά
- Floating bulk-selection bar
- PWA support
- Keyboard shortcuts

