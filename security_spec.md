# Security Specification — VCS Pharma Jobs (Vardhman Consultancy Services)

## 1. Data Invariants
1. Every private user document at `/users/{userId}` can only be read or written by the authenticated verified owner (`request.auth.uid == userId`) or an administrator (`isAdmin()`).
2. No client can create or modify `/admins/{adminId}` records (prevents privilege escalation).
3. Every job posting in `/jobs/{jobId}` requires an authenticated verified user matching `ownerId == request.auth.uid` (or `isAdmin()`), strict field allowlists, valid enum values, and server timestamps (`request.time`). Non-admin employers cannot self-publish as `'Active'` — they start in `'Pending'`.
4. Every `/applications/{applicationId}` document is locked to `candidateUid == request.auth.uid` (or `isAdmin()`). Candidates may only transition their own application status to `'Withdrawn'`; terminal `'Selected'` or `'Withdrawn'` states cannot be mutated by non-admins.
5. Every `/savedJobs/{savedJobId}` document is strictly scoped to `candidateUid == request.auth.uid` on get, list, create, and delete.
6. Every `/payments/{paymentId}` document can only be created with `status == 'Pending Verification'` and matching `employerUid == request.auth.uid`. Only `isAdmin()` can update payment status to `'Paid'`, `'Rejected'`, or `'Refunded'`.

## 2. Dirty Dozen Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read of `/users/userA`**: Fails master auth gate.
2. **Cross-user read of `/users/userA` by `userB`**: Fails `isOwner(userId) || isAdmin()`.
3. **Self-admin escalation write to `/admins/userB`**: Fails `allow write: if false;`.
4. **Shadow field injection on `/users/userB` (`{ ..., isAdmin: true }`)**: Fails `keys().hasOnly(...)`.
5. **Email spoofing without verification (`email: 'cvforvcs@gmail.com', email_verified: false`)**: Fails `email_verified == true`.
6. **Employer self-approving job status `'Active'` on create**: Fails `incoming().status == 'Pending' || isAdmin()`.
7. **Forged `candidateUid` on `/applications/app1`**: Fails `incoming().candidateUid == request.auth.uid`.
8. **Candidate self-promoting application status to `'Selected'`**: Fails owner update branch allowing only `'Withdrawn'`.
9. **Employer self-marking payment status `'Paid'` on create**: Fails `incoming().status == 'Pending Verification'`.
10. **Employer modifying payment status from `'Pending Verification'` to `'Paid'`**: Fails `isAdmin()` update gate.
11. **Oversized ID poisoning (200-char document ID)**: Fails `isValidId(id)` length <= 128 and regex check.
12. **Client-forged timestamp (`createdAt: '2020-01-01'`)**: Fails `incoming().createdAt == request.time`.
