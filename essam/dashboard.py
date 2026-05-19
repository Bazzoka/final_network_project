import socket
import struct
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
sock.bind(("", 5001))
mreq = struct.pack(
    "4sl",
    socket.inet_aton("224.1.1.1"),
    socket.INADDR_ANY
)

sock.setsockopt(
    socket.IPPROTO_IP,
    socket.IP_ADD_MEMBERSHIP,
    mreq
)

print(" Waiting for sensor data")
while True:
    data, addr = sock.recvfrom(1024)
    print(data.decode())