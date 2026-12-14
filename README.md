# StudentHub

StudentHub is a responsive academic management app built with HTML, CSS, and vanilla JavaScript. It supports personal courses, grades, GPA planning, attendance, tasks, deadlines, semester history, and a student recap.

## Run locally

From the `outputs` folder, start a local server:

```sh
python -m http.server 8000
```

Open `http://localhost:8000`. A local server is required for Supabase authentication, password recovery, notifications, and the service worker. The local demonstration mode can also be opened directly as a file in a modern browser.

## Supabase setup for accounts and device sync

The app can use Supabase Auth and a private per-student JSON record with row-level security. To enable it:

1. Create a Supabase project.
2. In `config.js`, replace `YOUR_PROJECT_REF` and `YOUR_SUPABASE_ANON_KEY` with the project URL and **publishable/anon** client key. Never put a `service_role` or secret key in browser code.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. In Supabase Auth settings, configure the allowed site URL and redirect URLs for the address you use to run StudentHub. For local development, allow `http://localhost:8000`; use your real HTTPS domain when deployed.
5. Choose the desired email-confirmation policy in Supabase Auth. Password reset emails are sent by Supabase and require its email delivery settings to be configured for production.
6. Serve the `outputs` folder over HTTPS in production. Browser notifications and secure authentication depend on a secure origin.

The schema restricts student records and device rows to the authenticated owner with row-level security. Realtime updates help keep open devices in sync. Concurrent edits use a version check; if another device saved first, StudentHub reloads the newer record and asks the student to retry the change rather than silently overwriting it.

Without valid Supabase configuration, StudentHub runs in local demonstration mode. Its local accounts and password reset are stored only in that browser profile. They are not secure server accounts and do not sync or recover across devices. Do not use demo mode for real sensitive academic records.

## Reminders and device management

Deadline/task notifications use the browser Notification API while StudentHub is open. They require notification permission; otherwise, reminders appear in the app while it is open. This build does not include a push delivery service for notifications while the browser is closed.

The device list lets a student remove another registered browser. Revocation is enforced when the app next checks in or receives a realtime update; an offline browser may not learn about revocation until it reconnects. Use Supabase's global sign-out option to invalidate all account sessions.

## Data and grading

- GPA is calculated as the sum of grade points multiplied by course credit hours, divided by graded credit hours.
- CGPA combines the current semester with saved semester history by credit weight. Save each semester once to avoid counting the same semester twice.
- The 4.0 classification defaults are First Class|4, First Class|3.6, Second Class Upper|3, Second Class Lower|2.5, Third Class|2, Pass|1, and Fail|0. Percentage defaults use A, B+, B, C+, C, D+, D, and F. Review and adjust the cutoffs in Settings to match your institution.
- Attendance totals use the sessions actually logged, with the semester session limit and warning threshold configurable in Settings. Student Wrapped excludes attendance.
- JSON export and the Student Wrapped image/PDF actions are initiated by the student in their browser.

## Main files

- `index.html` — app mount point and stylesheet/script loading.
- `styles.css` — responsive layouts, components, themes, and print styling.
- `app.js` — rendering, navigation, validation, calculations, forms, charts, local demo persistence, Supabase Auth/sync, reminders, and recap actions.
- `config.js` — optional Supabase client configuration and support contact.
- `supabase/schema.sql` — student-owned cloud record/device tables, row-level security, and version-checked save RPC.
