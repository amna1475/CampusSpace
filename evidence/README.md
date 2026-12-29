# Evidence

`tests.png` shows the terminal after `npm test` in `frontend`: the component tests (Jest) followed by the end-to-end tests (Playwright).

It was captured from a run against the production build, the real Express API and a temporary, seeded MongoDB database.

`logs.txt` holds real `/api/health` responses and Pino log lines for the correlation ID `exam-FA23-BCS-016`, first with the API running and then with it stopped. The database was temporary.

## How to capture `tests.png` again

1. In one PowerShell window, start the backend: `cd E:\campus-resource-booking\backend; npm run dev`
2. In a second window, start the frontend: `cd E:\campus-resource-booking\frontend; npm run dev`
3. Maximise a third window and run:

   ```powershell
   cd E:\campus-resource-booking\frontend
   Clear-Host
   npm test
   ```

4. Wait for both summaries: `Tests: ... passed` from Jest and `... passed` from Playwright. If they do not fit on one screen, zoom out with Ctrl and minus.
5. Press **Windows + Shift + S** and drag over the terminal.
6. Click the notification that appears, then the save icon, and save the picture as `E:\campus-resource-booking\evidence\tests.png`.

The end-to-end tests use the real database. Each run adds two bookings for `student1`, far in the future.
