"""Local account-based companion to the offline InternTrack app."""
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import Literal
from uuid import UUID
import json
import os
import secrets

from fastapi import Depends, FastAPI, HTTPException, Security
from fastapi.security import APIKeyHeader
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
import psycopg
from psycopg.types.json import Jsonb
from starlette.middleware.trustedhost import TrustedHostMiddleware


def connect():
    return psycopg.connect(os.environ['DATABASE_URL'], connect_timeout=5)


@asynccontextmanager
async def lifespan(app):
    accounts = json.loads(os.environ['TRACKER_ACCOUNTS'])
    if (not isinstance(accounts, dict) or not accounts or
        any(not name or not isinstance(k, str) or len(k) < 32 for name,k in accounts.items())
        or len(set(accounts.values())) != len(accounts)):
        raise RuntimeError('Provide distinct random account keys with at least 32 characters.')
    app.state.accounts = accounts
    with connect() as db:
        db.execute("""CREATE TABLE IF NOT EXISTS portfolios (
            account text PRIMARY KEY, revision bigint NOT NULL DEFAULT 0,
            records jsonb NOT NULL DEFAULT '[]'::jsonb)""")
    yield


app = FastAPI(lifespan=lifespan, title='InternTrack')
app.add_middleware(TrustedHostMiddleware, allowed_hosts=['localhost','127.0.0.1','testserver'])
key = APIKeyHeader(name='X-Tracker-Key')


def owner(value: str = Security(key)):
    for name, expected in app.state.accounts.items():
        if secrets.compare_digest(value.encode(), expected.encode()):
            return name
    raise HTTPException(403, 'Access denied')


class Entry(BaseModel):
    model_config = ConfigDict(extra='forbid')
    id: UUID
    company: str = Field(min_length=1, max_length=70)
    role: str = Field(min_length=1, max_length=80)
    stage: Literal['Hazırlık', 'Başvuruldu', 'Mülakat', 'Teklif', 'Olumsuz']
    when: str = ''
    cv: str = Field(default='', max_length=50)
    note: str = Field(default='', max_length=180)

    @field_validator('when')
    @classmethod
    def check_date(cls, value):
        if value:
            datetime.strptime(value, '%Y-%m-%dT%H:%M')
        return value


class Board(BaseModel):
    revision: int = Field(ge=0, lt=2**63)
    records: list[Entry] = Field(max_length=1000)


@app.get('/api/board')
def read(account: str = Depends(owner)):
    with connect() as db:
        row = db.execute('SELECT revision, records FROM portfolios WHERE account=%s',
                         (account,)).fetchone()
        return Board(revision=row[0], records=row[1]) if row else Board(revision=0, records=[])


@app.put('/api/board')
def save(board: Board, account: str = Depends(owner)):
    if len({r.id for r in board.records}) != len(board.records):
        raise HTTPException(422, 'Duplicate identifiers')
    with connect() as db:
        db.execute('INSERT INTO portfolios(account) VALUES(%s) ON CONFLICT DO NOTHING', (account,))
        row = db.execute("""UPDATE portfolios SET records=%s, revision=revision+1
                            WHERE account=%s AND revision=%s RETURNING revision""",
                         (Jsonb(board.model_dump(mode='json')['records']),account,board.revision)).fetchone()
        if not row:
            raise HTTPException(409, 'Refresh before editing a newer board')
        return Board(revision=row[0], records=board.records)


dist = Path(__file__).parent / 'ui' / 'dist'
if dist.is_dir():
    app.mount('/', StaticFiles(directory=dist, html=True))
