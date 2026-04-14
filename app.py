from fastapi import FastAPI

app = FastAPI()

@app.post("/login")
def login(data: dict):
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return {"error": "Missing fields"}, 400

    if password == "123456":
        return {"token": "fake-token"}

    return {"error": "Invalid credentials"}, 40