# Shree Shree Radha Krishna Chandra Mandir — Education rollout

## Active course page

The home menu and course card open `courses.html`. It uses the learner panel from Adminradag, the `gitadevsantosh` Firebase project and Google sign-in. Manage these courses in Adminradag. Its registration setup and database rules apply. The previous anonymous sign-in database and the local legacy admin page are separate. Existing registrations in the previous database are not automatically migrated.

## Legacy setup for the previous course portal

This release intentionally gates new registrations until the Firebase configuration has been checked. The app and admin panel use the existing Firebase project and catalog; the GitHub rules fragment is not automatically deployed by Vercel.

1. Back up the existing Realtime Database and export its current security rules. Do not replace unrelated rules.
2. In Firebase Authentication, ensure Anonymous sign-in is enabled. Check that the web app and admin panel domains are authorized if required.
3. Review and merge `education-rules.fragment.json` into the existing rules for `admins`, `courses`, `registrations`, and `educationSettings`. Remove any broader root or parent rules granting public reads/writes to these paths; otherwise they override child restrictions. Test on a separate staging database / Rules Playground first. Preserve unrelated app paths.
4. Ensure the authorized administrator's Firebase Auth UID has `admins/<UID> = true`. Never grant this role to a public account. The admin page displays the UID to copy.
5. In the admin panel edit the existing Gita course records (do not create duplicates). Set Level 1 with status Open, level=1, course title Bhagavad Gita - Level 1, original poster HTTPS URL, actual start date if announced, time, fee and syllabus. Set Level 2 with level=2, correct title and prerequisiteCourseId referencing the Level 1 course ID. For future courses set their prerequisite explicitly. No date or original photo has been supplied.
6. Test each case below against staging before opening registration. In production only after the rules are verified and the correct catalog is configured, set `educationSettings/secureRegistrationEnabled = true` (boolean) in Firebase Data. Set false to pause registration. Do not expose the database publicly.
7. Confirm the privacy policy covers name, age, occupation, address, mobile number, sharing with the temple administrator through WhatsApp, retention and deletion/contact procedure. Obtain parent/guardian consent where applicable.

## Legacy registrations

Existing registrations and course IDs were not deleted or rewritten. The old app saved random registration keys; new authenticated records use `<Firebase UID>_<course ID>`. The admin can still review legacy records. Old unauthenticated clients may be denied after rules hardening; notify users to refresh/update. Do not enable public reads to work around this. For a legacy student's approved progression, verify their identity and transfer the matching existing record to the new owner key through a trusted admin after the student supplies their authenticated account UID; check for duplicates, set ownerUid and courseId, retain status and batch, and archive the old row securely. Do not automatically match unverified phone numbers or duplicate existing passes. Old offline submissions are not automatically replayed; reconcile with the admin. Anonymous identity is device/browser-bound, not a verified phone identity. Phone OTP or a recoverable linked account is a later enhancement; clearing browser/app data can lose access.

## Operation

- Student submits all required fields, accepts consent, and sees a saved receipt only after Firebase confirms the write. WhatsApp opens a prefilled message to the existing administrator number; student must press Send. No candidate WhatsApp message or API is used.
- Admin reviews records, confirms valid applicants, and allocates the next 20 unique confirmed, unassigned registrations to a batch with a confirmed date and time. The transaction creates unique pass codes. No automatic start date is invented.
- Student refreshes My Courses to see status and admission pass. Admin verifies the code and records one check-in per registration. The pass is not a QR image; staff should match student identity. Admin approves completion and the next course unlocks when its prerequisite is completed for the same authenticated UID.
- Admin may export student data as CSV; keep these exports private.

## Required staging tests

- 19 confirmed unique applicants: batch allocation aborts; 20: allocates exactly 20; concurrent allocations do not reuse records.
- Duplicate submit same authenticated UID/course: existing record is returned; another account with same phone is flagged by admin, not verified automatically.
- Unauthorized read or list of another student's private record: denied. Student attempts status/pass changes or admin action: denied. Invalid/missing fields: denied.
- Level 2 direct database write without Level 1 completion: denied. Admin marks complete: next course unlocks. Cancelled pass: denied. Duplicate check-in: denied.
- Test Android WebView, light/dark theme, all three languages, WhatsApp opening only admin contact, lost connectivity, and pass display.
- Tests above require actual Firebase staging access and have not been run against live personal data.

Home image is the existing Bhakt Prahlad School video thumbnail, not a newly supplied original school photo; replace when the correct photo is available.
