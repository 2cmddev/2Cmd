"""Runs one command in a pseudo-terminal for codex/terminal.mjs, which Node cannot open without a native module.

Usage: python3 pty.py ROWS COLS COMMAND [ARGS...]
fd 0 goes to the command, its screen comes out on fd 1, and a line "ROWS COLS" on fd 3 resizes it.
Exits with the command's exit status. Standard library only; macOS and Linux.
"""
import errno
import fcntl
import os
import select
import struct
import sys
import termios


def resize(fd, rows, cols):
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', rows, cols, 0, 0))


def write_all(fd, data):
    while data:
        data = data[os.write(fd, data):]


def main():
    rows, cols, argv = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
    master, slave = os.openpty()
    resize(master, rows, cols)  # before the command starts, so its first frame has the right size
    pid = os.fork()
    if pid == 0:
        os.close(master)
        os.setsid()
        fcntl.ioctl(slave, termios.TIOCSCTTY, 0)
        for fd in (0, 1, 2):
            os.dup2(slave, fd)
        if slave > 2:
            os.close(slave)
        try:
            os.execvp(argv[0], argv)
        except OSError as error:
            os.write(2, ('2cmd: cannot run %s: %s\r\n' % (argv[0], error.strerror)).encode())
            os._exit(127)
    os.close(slave)

    inputs = [0, master, 3]
    control = b''
    while True:
        ready = select.select(inputs, [], [])[0]
        if master in ready:
            try:
                data = os.read(master, 65536)
            except OSError as error:
                if error.errno != errno.EIO:
                    raise
                data = b''
            if not data:
                break  # the command closed its terminal
            write_all(1, data)
        if 0 in ready:
            data = os.read(0, 65536)
            if data:
                write_all(master, data)
            else:
                inputs.remove(0)
        if 3 in ready:
            data = os.read(3, 4096)
            if not data:
                inputs.remove(3)
            control += data
            while b'\n' in control:
                line, control = control.split(b'\n', 1)
                size = line.split()
                if len(size) == 2 and all(part.isdigit() for part in size):
                    resize(master, int(size[0]), int(size[1]))  # the kernel sends the command SIGWINCH

    status = os.waitpid(pid, 0)[1]
    sys.exit(os.WEXITSTATUS(status) if os.WIFEXITED(status) else 128 + os.WTERMSIG(status))


main()
