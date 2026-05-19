import socket

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(('127.0.0.1', 5000))
multicast_socket = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
print(" started server listening to sensors ")
print(" Sending multicast to:", "224.1.1.1")
while True:
    data, address = sock.recvfrom(1024)
    message = data.decode()
    print(f"[RECEIVED] {address} -> {message}")

    multicast_socket.sendto(
        message.encode(),
        ("224.1.1.1", 5001)
    )