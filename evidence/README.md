# Evidence

`tests.png` shows the terminal after `npm test` in `frontend`: the component tests (Jest) followed by the end-to-end tests (Playwright).

It is from before the health, logging and signup tests were added, so it shows 11 unit and 14 end-to-end tests instead of 26 and 15. Retake it with the steps below.

It was captured from a run against the production build, the real Express API and a temporary, seeded MongoDB database.

`logs.txt` holds real `/api/health` responses and Pino log lines for the correlation ID `exam-FA23-BCS-016`, first with the API running and then with it stopped. The database was temporary.

## How to capture `tests.png` again

1. In one PowerShell window, start the backend: `cd E:\CampusSpace\backend; npm run dev`
2. In a second window, start the frontend: `cd E:\CampusSpace\frontend; npm run dev`
3. Maximise a third window and run:

   ```powershell
   cd E:\CampusSpace\frontend
   Clear-Host
   npm test
   ```

4. Wait for both summaries: `Tests: ... passed` from Jest and `... passed` from Playwright. If they do not fit on one screen, zoom out with Ctrl and minus.
5. Press **Windows + Shift + S** and drag over the terminal.
6. Click the notification that appears, then the save icon, and save the picture as `E:\CampusSpace\evidence\tests.png`.

The end-to-end tests use the real database. Each run adds three bookings, far in the future, and one student named `e2e-...`.
