
from flask import Flask, jsonify, request, redirect
import secrets
import string
from db import get_connection

app = Flask(__name__)

# Characters available for short codes
characters = string.ascii_letters + string.digits


def generate_short_code():
    return ''.join(secrets.choice(characters) for _ in range(6))


# Home route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to LinkForge API",
        "status": "running"
    })


# Health check route
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"})


# Create a short link
@app.route("/api/links", methods=["POST"])
def create_link():
    data = request.get_json(silent=True) or {}
    original_url = data.get("url", "").strip()

    if not original_url.startswith(("http://", "https://")):
        return jsonify({
            "error": "A valid HTTP or HTTPS URL is required"
        }), 400

    short_code = generate_short_code()

    conn = get_connection()

    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO links (short_code, original_url)
                VALUES (%s, %s)
                RETURNING id;
                """,
                (short_code, original_url)
            )

            link_id = cur.fetchone()[0]

        conn.commit()

    finally:
        conn.close()

    return jsonify({
        "id": link_id,
        "short_code": short_code,
        "short_url": f"{request.host_url.rstrip('/')}/{short_code}",
        "original_url": original_url
    }), 201


# Get all links
@app.route("/api/links", methods=["GET"])
def get_links():
    conn = get_connection()

    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, short_code, original_url, clicks
                FROM links
                ORDER BY id;
            """)

            rows = cur.fetchall()

        all_links = []

        for row in rows:
            all_links.append({
                "id": row[0],
                "short_code": row[1],
                "original_url": row[2],
                "clicks": row[3],
                "short_url": f"{request.host_url.rstrip('/')}/{row[1]}"
            })

        return jsonify(all_links), 200

    finally:
        conn.close()


# Delete a short link
@app.route("/api/links/<short_code>", methods=["DELETE"])
def delete_link(short_code):
    conn = get_connection()

    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                DELETE FROM links
                WHERE short_code = %s
                RETURNING short_code;
                """,
                (short_code,)
            )

            deleted_link = cur.fetchone()

        conn.commit()

        if deleted_link is None:
            return jsonify({
                "error": "Short URL not found"
            }), 404

        return jsonify({
            "message": "Link deleted successfully",
            "short_code": deleted_link[0]
        }), 200

    finally:
        conn.close()



# Redirect to original URL and track clicks
@app.route("/<short_code>", methods=["GET"])
def redirect_to_original(short_code):
    conn = get_connection()

    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE links
                SET clicks = clicks + 1
                WHERE short_code = %s
                RETURNING original_url;
                """,
                (short_code,)
            )

            result = cur.fetchone()

        conn.commit()

    finally:
        conn.close()

    if result is None:
        return jsonify({
            "error": "Short URL not found"
        }), 404

    return redirect(result[0])



if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
