import os
import shutil
import sqlite3
import re

email_pattern = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')

brave_login_data = r"C:\Users\t3j4s\AppData\Local\BraveSoftware\Brave-Browser\User Data\Default\Login Data"
chrome_login_data = r"C:\Users\t3j4s\AppData\Local\Google\Chrome\User Data\Default\Login Data"

login_files = {
    "Brave": brave_login_data,
    "Chrome": chrome_login_data
}

found_emails = set()
supabase_logins = []

for browser, path in login_files.items():
    if not os.path.exists(path):
        print(f"{browser} Login Data not found at {path}")
        continue
        
    print(f"Reading {browser} Login Data...")
    temp_db = f"scratch/temp_login_data_{browser}.db"
    try:
        shutil.copy2(path, temp_db)
        conn = sqlite3.connect(temp_db)
        cursor = conn.cursor()
        
        # Check if logins table exists
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='logins'")
        if cursor.fetchone():
            cursor.execute("SELECT origin_url, username_value FROM logins")
            rows = cursor.fetchall()
            for origin_url, username in rows:
                if username:
                    if email_pattern.match(username):
                        found_emails.add(username.lower())
                    if 'supabase' in origin_url.lower():
                        supabase_logins.append((browser, origin_url, username))
        conn.close()
        os.remove(temp_db)
    except Exception as e:
        print(f"Error reading {browser} login data: {e}")
        if os.path.exists(temp_db):
            os.remove(temp_db)

print("\nSaved email addresses found in browser login data:")
for email in sorted(found_emails):
    print(f"- {email}")

if supabase_logins:
    print("\nSpecific Supabase logins found:")
    for browser, url, user in supabase_logins:
        print(f"- [{browser}] {url} -> Username: {user}")
else:
    print("\nNo specific Supabase logins saved in browser.")
