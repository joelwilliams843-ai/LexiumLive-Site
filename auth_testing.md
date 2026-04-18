# Auth Testing Playbook — Lexium Live Dashboard

## MongoDB Verification
```
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
db.users.findOne({role: "admin"}, {password_hash: 1})
```
Verify:
- bcrypt hash starts with `$2b$`
- Indexes exist on `users.email` (unique), `login_attempts.identifier`, `password_reset_tokens.expires_at` (TTL)

## API Testing
```
# Login (store cookies, also returns Bearer access_token in body for localStorage path)
curl -c cookies.txt -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lexiumlive.com","password":"LexiumAdmin!2026"}'

# Cookie path
curl -b cookies.txt http://localhost:8001/api/auth/me

# Bearer path
TOKEN=$(curl -s -X POST http://localhost:8001/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@lexiumlive.com","password":"LexiumAdmin!2026"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['access_token'])")
curl -H "Authorization: Bearer $TOKEN" http://localhost:8001/api/auth/me
```

Expected:
- Login returns user object + `access_token` + `refresh_token` + httpOnly cookies set
- `/me` returns same user from token
- Bad credentials return 401
- 5 failed attempts → 429 lockout (15 min)

## Protected Endpoints
All `/api/artists`, `/api/events`, `/api/contacts`, `/api/documents` require auth. Without token → 401.

## Seed Data
After first login:
- Artists: ≥ 6
- Events: ≥ 4
- Contacts: ≥ 6
- Users: admin + 1 staff
