import socket
import time
import random
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
print("Temp sensor started")
while True:
    temperature = random.randint(20, 40)
    message = f"Temp: {temperature} C"
    sock.sendto(message.encode(), ("127.0.0.1", 5000))
    print("Sent:", message)
    time.sleep(2)