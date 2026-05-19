import socket
import time
import random
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
print("Motion sensor started")
while True:
    motion = random.choice(["MOTION DETECTED", "NO MOTION"])
    message = f"motion : {motion}"
    sock.sendto(message.encode(), ("127.0.0.1", 5000))
    print("Sent:", message)
    time.sleep(3)