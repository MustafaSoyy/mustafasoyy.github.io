from uuid import uuid4
import os, secrets, json
from fastapi.testclient import TestClient
from api import app

a,b = ({'X-Tracker-Key': secrets.token_hex(32)} for _ in range(2))
os.environ['TRACKER_ACCOUNTS'] = json.dumps({uuid4().hex:k['X-Tracker-Key'] for k in (a,b)})
with TestClient(app) as c:
    url = '/api/board'
    assert c.get(url).status_code in (401,403)
    item = dict(id=uuid4().hex,company='Demo',role='QA',stage='Mülakat')
    body = dict(revision=0,records=[item])
    assert c.put(url, headers=a, json=body).json()['revision'] == 1
    assert c.put(url, headers=a, json=body).status_code == 409
    assert c.get(url, headers=b).json()['records'] == []
    assert c.get(url, headers=a).json()['records'][0]['company']=='Demo'
    assert c.put(url, headers=b, json=dict(body,records=[item,item])).status_code==422
    print('Isolation, stale writes and duplicate records passed')
