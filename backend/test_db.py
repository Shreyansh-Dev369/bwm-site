import psycopg2

passwords = ['', 'postgres', 'admin', 'root', '1234', '123456', 'password', 'Postgres', 'Postgres123', 'admin123']
success = False
for pwd in passwords:
    try:
        conn = psycopg2.connect(dbname='postgres', user='postgres', password=pwd, host='localhost', port=5432)
        print(f"CONNECTED_SUCCESSFULLY: {pwd}")
        conn.close()
        success = True
        break
    except Exception as e:
        pass

if not success:
    print("NO_PASSWORD_MATCHED")
