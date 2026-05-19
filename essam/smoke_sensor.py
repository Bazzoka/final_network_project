import socket
import time
import random
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sensor_name = "SMOKE_SENSOR"
print("Smoke sensor started")
while True:
    smoke = random.choice(["SAFE", "SMOKE DETECTED"])
    message = f"Smoke: {smoke}"
    sock.sendto(message.encode(), ("127.0.0.1", 5000))
    print("Sent:", message)
    time.sleep(5)