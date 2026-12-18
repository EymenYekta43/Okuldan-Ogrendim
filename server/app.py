from datetime import datetime, timezone
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

latest_alarm = {
    "active": False,
    "magnitude_g": 0.0,
    "timestamp": None,
    "device": None,
}


@app.post("/api/alarm")
def receive_alarm():
    data = request.get_json(silent=True) or {}
    magnitude_g = float(data.get("magnitude_g", 0.0))
    latest_alarm.update({
        "active": True,
        "magnitude_g": magnitude_g,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "device": data.get("device", "nodemcu-mpu6050"),
    })
    return jsonify({"status": "ok", "alarm": latest_alarm}), 201


@app.get("/api/alarm/latest")
def get_latest_alarm():
    return jsonify(latest_alarm)


@app.post("/api/alarm/clear")
def clear_alarm():
    latest_alarm["active"] = False
    return jsonify({"status": "cleared"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
