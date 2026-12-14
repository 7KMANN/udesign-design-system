import { defineTaskToolPhone } from "./task-tool-phone"

// Wave 2 open issue 7 in Chromium (Chrome for Android's engine): the checks are in task-tool-phone.ts;
// Firefox runs them from task-tool-phone-firefox.spec.ts.
defineTaskToolPhone("chromium")
