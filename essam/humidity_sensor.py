import socket
import time
import random
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sensor_name = "HUMIDITY_SENSOR"
print("humidity sensor started")
while True:
    humidity = random.randint(40, 90)
    message = f"humidity: {humidity}%"
    sock.sendto(message.encode(), ("127.0.0.1", 5000))
    print("Sent:", message)
    time.sleep(4)