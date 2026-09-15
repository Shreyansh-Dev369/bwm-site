import psycopg2

users = ['postgres', 'LENOVO', 'admin', 'root']
passwords = ['', 'postgres', 'admin', 'root', '1234', '123456', 'password']

found = False
for u in users:
    for p in passwords:
        try:
            conn = psycopg2.connect(dbname='postgres', user=u, password=p, host='127.0.0.1', port=5432)
            print(f"PG_SUCCESS: user={u}, password={p}")
            conn.close()
            found = True
            break
        except Exception:
            pass
    if found:
        break

if not found:
    print("PG_NO_MATCH")
