# Jeddah Run 3D Security Specification

## 1. Data Invariants
- Every document in `/users/{userId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's profile.
- Every document in `/leaderboard/{userId}` contains zero PII (no email, phone, or address) and is keyed strictly by `userId == request.auth.uid`.
- Numeric progress fields (`coins`, `highScore`, `totalRuns`, `score`, `coinsCollected`) must be non-negative integers within realistic bounds (`<= 999999999`).
- Timestamps (`createdAt`, `updatedAt`) are enforced to match `request.time`, and `createdAt` and `uid` are immutable on update.
- All array fields (`unlockedCharacters`, `unlockedOutfits`, `unlockedShoes`) are strictly bounded in size (`<= 30`) and type-checked.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/users/attacker`: rejected by `isSignedIn()`.
2. Authenticated user reading another user's `/users/victim`: rejected by `isOwner(userId)`.
3. Listing `/users` collection to scrape profiles: rejected by `allow list: if false;`.
4. Unverified email user writing to `/users/{uid}`: rejected by `isVerifiedUser()`.
5. Identity spoofing on create (`/users/userA` with `uid: "userB"`): rejected by `data.uid == request.auth.uid`.
6. Ghost/shadow field injection (`isAdmin: true`) on `/users/{uid}`: rejected by `hasOnly(...)`.
7. Negative coins (`coins: -500`) or absurd integer (`coins: 1e15`): rejected by range check.
8. Oversized string ID in `selectedCharacter` (1500 chars): rejected by `size() <= 32` and regex.
9. Oversized array in `unlockedCharacters` (100 items): rejected by `size() <= 20`.
10. Mutating immutable `uid` or `createdAt` on `/users/{uid}` update: rejected by immutability gate.
11. Spoofing server timestamp (`updatedAt` != `request.time`): rejected by `incoming().updatedAt == request.time`.
12. Overwriting someone else's `/leaderboard/victim` score: rejected by `isOwner(userId)`.
