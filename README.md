# Classroom Hub (Bootstrap)

React + TypeScript + Vite + **Bootstrap 5**, react-hook-form, zod, react-router.
Frontend only: there is no backend. Everything is saved in the browser's localStorage.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # type-check + production build

## Flow
    /register or /login  ->  /  Dashboard  ->  /classes/new       (Create class)
                                           ->  /classes/join      (Join class)
                                           ->  /classes/:id       (Class page: Stream / Classwork / People)
                                           ->  /classes/:id/edit  (Edit class, teacher only)
After logging in, the left sidebar has: Dashboard, Create class, Join class, Log out.

## Try "Join class"
Classes are stored in this browser, so use two accounts in the SAME browser window:
1. Register account A, create a class, copy its invite code.
2. Log out, register account B, open "Join class" and enter the code.
(A private/incognito window has separate storage and will not see the class.)

## Styling
Bootstrap is loaded in src/main.tsx. Our own small additions (teal brand colour, sidebar,
class card banner) are in src/index.css. No JavaScript from Bootstrap is used.

## Class card and class page
- Click a class card to open it. The teacher's cards have a "three dots" menu: **Edit** / **Delete**.
- The class page works like Google Classroom:
  - **Stream**: coloured banner, class code (teacher) or teacher name (student), "Upcoming" box,
    announcements with class comments. New assignments/materials appear here automatically.
  - **Classwork**: teacher creates / edits / deletes assignments and materials; click an item to expand it.
  - **Grades** (teacher only; students do not see this tab): a table of students x assignments where the teacher types scores.
  - **People**: teacher and students. The teacher can remove a student; a student can leave from the class page.
- Deleting a class also deletes its announcements and classwork.

## Structure
    src/
      lib/         token.ts, format.ts, theme.ts (colour per subject)
      schemas/     auth.ts, classroom.ts, content.ts   <- zod rules
      api/         auth.ts, classroom.ts, stream.ts, classwork.ts, grades.ts, store.ts  <- localStorage "database"
      context/     AuthContext.tsx
      routes/      ProtectedRoute.tsx, GuestRoute.tsx
      components/  AppLayout, AuthShell, ClassCard, ClassForm, CreateClassForm, JoinClassForm,
                   ActionMenu (three-dots menu), ConfirmModal, DeleteClassModal, CopyCode, ui, icons
        class/     StreamTab, PostCard, ClassworkTab, WorkForm, PeopleTab, GradesTab
      pages/       Login, Register, Dashboard, CreateClass, JoinClass, ClassDetail, EditClass
      class-detail.css   <- styles for the class card menu and the class page

## Reset
Clear this site's data in the browser (DevTools > Application > Storage).
