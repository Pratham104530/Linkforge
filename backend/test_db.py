from db import get_connection

try:
    conn = get_connection()
    print("PostgreSQL connection successful!")

    conn.close()
    print("Database connection closed.")

except Exception as error:
    print("Database connection failed:", error)
