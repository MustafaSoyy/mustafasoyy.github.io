# InternTrack · account edition

[Browser-only edition](https://mustafasoyy.github.io/interntrack/) · [CI](../.github/workflows/quality.yml)

A React dashboard backed by FastAPI and PostgreSQL. Each provisioned account owns a separate board. A conditional update requires the last revision the client read. A stale tab receives HTTP 409. The public demo has independent storage and never transfers records to this service.

```mermaid
flowchart LR
  UI[React] --> API[FastAPI]
  API --> Account[Account lookup]
  Account --> Revision[Revision check]
  Revision --> PG[(PostgreSQL)]
```

## Local setup

Use Node 22, Python 3.12 and an empty local PostgreSQL database. From the server directory run the following in Bash.

```bash
(cd ui && npm ci && npm run build)
python -m pip install -r requirements.txt
export DATABASE_URL=postgresql://localhost/interntrack
export TRACKER_ACCOUNTS=$(python -c 'import json,secrets; print(json.dumps({"demo":secrets.token_hex(32)}))')
python -c 'import os,json; print(json.loads(os.environ["TRACKER_ACCOUNTS"])["demo"])'
uvicorn api:app --host 127.0.0.1 --port 8091
```

Open http://127.0.0.1:8091 and paste the generated demo key into the password field. Keep the key private. Reloading discards it from application state. Set a JSON map of unique account names to random keys in the server environment to provision more users. Never reassign a name to a different user. Use synthetic data only. No hosted login service, recovery or public deployment is included.

Run `python verify.py` against a disposable database to check isolation, stale updates, duplicate identifiers and missing credentials. This creates test rows.
