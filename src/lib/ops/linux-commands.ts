/**
 * Linux command reference data. Each example is [command, what it does]; a third element `true` marks a
 * command that deletes data or can lock you out, which the page highlights.
 */
export type Example = [string, string] | [string, string, true];
export interface Command { name: string; cat: string; desc: string; ex: Example[]; aka?: string }

export const CATEGORIES: [string, string][] = [
  ['files', 'Files & folders'],
  ['view', 'Viewing text'],
  ['text', 'Text processing'],
  ['search', 'Searching'],
  ['perm', 'Permissions'],
  ['proc', 'Processes'],
  ['sys', 'System info'],
  ['disk', 'Disks & storage'],
  ['net', 'Networking'],
  ['remote', 'SSH & transfer'],
  ['archive', 'Archives'],
  ['pkg', 'Packages'],
  ['svc', 'Services & logs'],
  ['users', 'Users & groups'],
  ['shell', 'Shell basics'],
];

export const COMMANDS: Command[] = [
  // files
  { name: 'ls', cat: 'files', desc: 'List files and folders.', ex: [
    ['ls -la', 'All files, including hidden ones, with permissions, owner, size and date'],
    ['ls -lh', 'Sizes in K, M, G instead of bytes'],
    ['ls -lt', 'Newest first'],
    ['ls -lS', 'Largest first'],
  ] },
  { name: 'cd', cat: 'files', desc: 'Change the current folder.', ex: [
    ['cd /var/log', 'Go to an absolute path'],
    ['cd ..', 'Up one level'],
    ['cd ~', 'Your home folder (plain cd does the same)'],
    ['cd -', 'Back to the previous folder'],
  ] },
  { name: 'pwd', cat: 'files', desc: 'Print the current folder.', ex: [['pwd', 'Show where you are']] },
  { name: 'mkdir', cat: 'files', desc: 'Create folders.', ex: [
    ['mkdir backups', 'Create one folder'],
    ['mkdir -p app/src/components', 'Create the whole path, no error if it exists'],
  ] },
  { name: 'cp', cat: 'files', desc: 'Copy files and folders.', ex: [
    ['cp file.txt file.bak', 'Copy a file'],
    ['cp -r src/ backup/', 'Copy a folder and everything in it'],
    ['cp -a /etc/nginx /root/nginx-backup', 'Copy keeping permissions, owners and timestamps'],
    ['cp -i *.conf /etc/app/', 'Ask before overwriting'],
  ] },
  { name: 'mv', cat: 'files', desc: 'Move or rename files and folders.', ex: [
    ['mv old.txt new.txt', 'Rename'],
    ['mv *.log logs/', 'Move several files into a folder'],
    ['mv -n a.txt dir/', 'Never overwrite an existing file'],
  ] },
  { name: 'rm', cat: 'files', desc: 'Delete files and folders. There is no recycle bin.', ex: [
    ['rm file.txt', 'Delete a file'],
    ['rm -i *.tmp', 'Ask before each delete'],
    ['rm -r build/', 'Delete a folder and its contents', true],
    ['rm -rf node_modules', 'Force-delete without asking — double-check the path', true],
  ] },
  { name: 'touch', cat: 'files', desc: 'Create an empty file or update its timestamp.', ex: [
    ['touch notes.md', 'Create the file if it does not exist'],
    ['touch -d "2 days ago" file', 'Set a specific modification time'],
  ] },
  { name: 'ln', cat: 'files', desc: 'Create links to files.', ex: [
    ['ln -s /etc/nginx/sites-available/site.conf /etc/nginx/sites-enabled/', 'Symbolic link (shortcut)'],
    ['ln -sfn releases/v2 current', 'Point an existing link somewhere else'],
  ] },
  { name: 'stat', cat: 'files', desc: 'Detailed information about a file.', ex: [
    ['stat file.txt', 'Size, permissions, owner and access/modify/change times'],
    ['stat -c "%a %U %n" *', 'Just octal permissions, owner and name'],
  ] },
  { name: 'file', cat: 'files', desc: 'Detect what kind of file something is.', ex: [['file download.bin', 'e.g. “gzip compressed data” or “ELF 64-bit executable”']] },
  { name: 'tree', cat: 'files', desc: 'Show a folder as a tree (install the tree package).', ex: [
    ['tree -L 2', 'Two levels deep'],
    ['tree -I node_modules', 'Skip a folder'],
  ] },
  { name: 'realpath', cat: 'files', desc: 'Full absolute path of a file.', ex: [['realpath ./config.yml', 'Resolve . .. and symlinks']] },

  // view
  { name: 'cat', cat: 'view', desc: 'Print files to the screen or join them.', ex: [
    ['cat /etc/os-release', 'Show a file'],
    ['cat -n script.sh', 'With line numbers'],
    ['cat a.txt b.txt > both.txt', 'Join files into one'],
  ] },
  { name: 'less', cat: 'view', desc: 'Scroll through a long file. q quits, / searches.', ex: [
    ['less /var/log/syslog', 'Open a file'],
    ['less +F app.log', 'Follow new lines like tail -f (Ctrl+C to stop following)'],
  ] },
  { name: 'head', cat: 'view', desc: 'First lines of a file.', ex: [
    ['head -n 20 file.csv', 'First 20 lines'],
    ['head -c 100 file.bin', 'First 100 bytes'],
  ] },
  { name: 'tail', cat: 'view', desc: 'Last lines of a file, or follow it as it grows.', ex: [
    ['tail -n 50 app.log', 'Last 50 lines'],
    ['tail -f /var/log/nginx/access.log', 'Watch new lines live'],
    ['tail -F app.log', 'Keep following even if the log is rotated'],
  ] },
  { name: 'wc', cat: 'view', desc: 'Count lines, words and bytes.', ex: [
    ['wc -l access.log', 'Number of lines'],
    ['ls | wc -l', 'Number of files in a folder'],
  ] },
  { name: 'diff', cat: 'view', desc: 'Show differences between files.', ex: [
    ['diff -u old.conf new.conf', 'Unified diff, the format git uses'],
    ['diff -rq dir1 dir2', 'Which files differ between two folders'],
  ] },
  { name: 'nano', cat: 'view', desc: 'Simple terminal text editor. Ctrl+O saves, Ctrl+X exits.', ex: [['sudo nano /etc/hosts', 'Edit a system file']] },
  { name: 'vim', cat: 'view', desc: 'Powerful terminal editor. i to type, Esc then :wq to save and quit, :q! to quit without saving.', ex: [
    ['vim +42 file.py', 'Open at line 42'],
    ['vim -R file', 'Read-only'],
  ] },

  // text
  { name: 'grep', cat: 'text', desc: 'Find lines that match a pattern.', ex: [
    ['grep -i "error" app.log', 'Case-insensitive search'],
    ['grep -rn "TODO" src/', 'Search a folder recursively, with line numbers'],
    ['grep -v "^#" config', 'Lines that do NOT match (here: skip comments)'],
    ['grep -C 3 "panic" app.log', '3 lines of context around each match'],
    ['grep -E "4[0-9]{2} " access.log', 'Extended regex: all 4xx responses'],
  ] },
  { name: 'sed', cat: 'text', desc: 'Find and replace, or edit text in a stream.', ex: [
    ["sed 's/http:/https:/g' links.txt", 'Replace every occurrence and print the result'],
    ["sed -i 's/DEBUG=true/DEBUG=false/' .env", 'Edit the file in place (macOS: sed -i \'\' …)'],
    ["sed -n '10,20p' file", 'Print only lines 10–20'],
    ["sed '/^$/d' file", 'Remove empty lines'],
  ] },
  { name: 'awk', cat: 'text', desc: 'Process text column by column.', ex: [
    ["awk '{print $1}' access.log", 'First column (e.g. client IP)'],
    ["awk -F: '{print $1}' /etc/passwd", 'Use : as the separator — list usernames'],
    ["awk '{sum += $5} END {print sum}' data.txt", 'Sum a column'],
    ["awk '$9 >= 500' access.log", 'Rows where column 9 (status) is 500 or more'],
  ] },
  { name: 'sort', cat: 'text', desc: 'Sort lines.', ex: [
    ['sort names.txt', 'Alphabetical'],
    ['sort -n numbers.txt', 'Numeric'],
    ['sort -k2 -t, -nr data.csv', 'By the 2nd comma-separated column, largest first'],
    ['du -sh * | sort -h', 'Sort human-readable sizes (1K, 2M, 3G)'],
  ] },
  { name: 'uniq', cat: 'text', desc: 'Remove or count repeated lines (sort first).', ex: [
    ['sort list.txt | uniq', 'Unique lines'],
    ["awk '{print $1}' access.log | sort | uniq -c | sort -nr | head", 'Top client IPs by request count'],
  ] },
  { name: 'cut', cat: 'text', desc: 'Pick columns or characters from each line.', ex: [
    ['cut -d, -f1,3 data.csv', 'Columns 1 and 3 of a CSV'],
    ['cut -c1-10 file', 'First 10 characters of each line'],
  ] },
  { name: 'tr', cat: 'text', desc: 'Translate or delete characters.', ex: [
    ["echo hello | tr 'a-z' 'A-Z'", 'Uppercase'],
    ["tr -d '\\r' < win.txt > unix.txt", 'Remove Windows line endings'],
  ] },
  { name: 'jq', cat: 'text', desc: 'Query and pretty-print JSON (install the jq package).', ex: [
    ['curl -s https://api.github.com/repos/nginx/nginx | jq .', 'Pretty-print'],
    ["jq -r '.items[].name' data.json", 'Extract a field from every item, without quotes'],
    ["jq 'select(.status == \"failed\")' events.json", 'Filter objects'],
  ] },
  { name: 'xargs', cat: 'text', desc: 'Turn input lines into command arguments.', ex: [
    ['find . -name "*.log" | xargs rm', 'Delete every file found', true],
    ['find . -name "*.jpg" -print0 | xargs -0 -P4 -I{} convert {} -resize 50% {}', 'Safe with spaces, 4 in parallel'],
  ] },
  { name: 'tee', cat: 'text', desc: 'Write output to a file and the screen at once.', ex: [
    ['make 2>&1 | tee build.log', 'See the build and save a log'],
    ['echo "1.1.1.1 dns" | sudo tee -a /etc/hosts', 'Append to a root-owned file (sudo echo > won’t work)'],
  ] },

  // search
  { name: 'find', cat: 'search', desc: 'Find files by name, size, age and more.', ex: [
    ['find . -name "*.yml"', 'By name (quote the pattern)'],
    ['find /var/log -type f -size +100M', 'Files over 100 MB'],
    ['find . -type f -mtime -1', 'Changed in the last 24 hours'],
    ['find /tmp -type f -mtime +7 -delete', 'Delete files older than 7 days', true],
    ['find . -type d -name node_modules -prune', 'Find folders, without descending into them'],
  ] },
  { name: 'which', cat: 'search', desc: 'Where a command lives.', ex: [['which python3', 'e.g. /usr/bin/python3'], ['type ll', 'Also shows aliases and shell built-ins']] },
  { name: 'locate', cat: 'search', desc: 'Very fast file search from a database (plocate/mlocate).', ex: [['locate nginx.conf', 'Search by name'], ['sudo updatedb', 'Refresh the database']] },

  // perm
  { name: 'chmod', cat: 'perm', desc: 'Change who can read, write or run a file.', ex: [
    ['chmod +x deploy.sh', 'Make a script executable'],
    ['chmod 644 index.html', 'Owner read/write, everyone else read'],
    ['chmod 600 ~/.ssh/id_ed25519', 'Private: only you can read it (SSH requires this)'],
    ['chmod -R u+rwX,go-w site/', 'Recursive; X adds execute only to folders'],
  ] },
  { name: 'chown', cat: 'perm', desc: 'Change the owner of files.', ex: [
    ['sudo chown www-data:www-data /var/www/site -R', 'Give a folder to the web server user'],
    ['sudo chown $USER file', 'Take ownership of a file'],
  ] },
  { name: 'sudo', cat: 'perm', desc: 'Run a command as root (or another user).', ex: [
    ['sudo apt update', 'Run one command as root'],
    ['sudo -i', 'Root shell'],
    ['sudo -u postgres psql', 'Run as another user'],
    ['sudo !!', 'Repeat the last command with sudo'],
  ] },
  { name: 'umask', cat: 'perm', desc: 'Default permissions for new files.', ex: [['umask', 'Show it (022 → new files are 644)'], ['umask 027', 'No access for “others” in this shell']] },

  // proc
  { name: 'ps', cat: 'proc', desc: 'List running processes.', ex: [
    ['ps aux', 'Every process with CPU and memory use'],
    ['ps aux --sort=-%mem | head', 'Top memory users'],
    ['ps -ef --forest', 'Show parent/child tree'],
  ] },
  { name: 'top', cat: 'proc', desc: 'Live view of processes and load. q quits; htop is friendlier.', ex: [
    ['top', 'Press M to sort by memory, P by CPU'],
    ['htop', 'Interactive, colourful (install htop)'],
  ] },
  { name: 'kill', cat: 'proc', desc: 'Send a signal to a process (by default, ask it to stop).', ex: [
    ['kill 1234', 'Politely stop process 1234 (SIGTERM)'],
    ['kill -9 1234', 'Force-kill — no chance to clean up', true],
    ['kill -HUP 1234', 'Ask it to reload config (many daemons support this)'],
  ] },
  { name: 'pkill', cat: 'proc', desc: 'Stop processes by name.', aka: 'killall pgrep', ex: [
    ['pgrep -a node', 'Find PIDs and command lines by name'],
    ['pkill -f "python app.py"', 'Stop processes whose command line matches'],
    ['killall nginx', 'Stop every process with that exact name', true],
  ] },
  { name: 'nohup', cat: 'proc', desc: 'Keep a command running after you log out.', ex: [
    ['nohup ./long-job.sh > job.log 2>&1 &', 'Run in the background, log to a file'],
    ['jobs; fg %1', 'List background jobs, bring one back'],
  ] },
  { name: 'lsof', cat: 'proc', desc: 'Which process has a file or port open.', ex: [
    ['sudo lsof -i :8080', 'What is using port 8080'],
    ['lsof +D /var/log', 'Open files under a folder'],
  ] },
  { name: 'tmux', cat: 'proc', desc: 'Terminal sessions that survive disconnects.', ex: [
    ['tmux new -s work', 'Start a named session'],
    ['tmux attach -t work', 'Reattach later (Ctrl+b then d detaches)'],
    ['tmux ls', 'List sessions'],
  ] },

  // sys
  { name: 'uname', cat: 'sys', desc: 'Kernel and architecture.', ex: [['uname -a', 'Everything'], ['uname -m', 'Architecture, e.g. x86_64 or aarch64']] },
  { name: 'cat /etc/os-release', cat: 'sys', desc: 'Which Linux distribution and version.', aka: 'lsb_release os version distro', ex: [['cat /etc/os-release', 'e.g. Ubuntu 24.04 LTS'], ['hostnamectl', 'OS, kernel, hostname and hardware']] },
  { name: 'uptime', cat: 'sys', desc: 'How long the system has been up, and load averages.', ex: [['uptime', 'Load for the last 1, 5 and 15 minutes']] },
  { name: 'free', cat: 'sys', desc: 'Memory and swap usage.', ex: [['free -h', 'Human-readable; “available” is what apps can still use']] },
  { name: 'lscpu', cat: 'sys', desc: 'CPU details.', ex: [['lscpu', 'Model, cores, threads'], ['nproc', 'Just the number of CPUs']] },
  { name: 'date', cat: 'sys', desc: 'Show or format the date and time.', ex: [
    ['date -u', 'Current time in UTC'],
    ['date +%F_%H-%M', 'e.g. 2026-12-16_09-30, handy in file names'],
    ['timedatectl', 'Time zone and NTP sync status'],
  ] },
  { name: 'env', cat: 'sys', desc: 'Environment variables.', ex: [['env | sort', 'All variables'], ['echo "$PATH"', 'One variable']] },
  { name: 'dmesg', cat: 'sys', desc: 'Kernel messages (hardware, drivers, out-of-memory kills).', ex: [['sudo dmesg -T | tail -50', 'Recent messages with readable times'], ['sudo dmesg -T | grep -i oom', 'Find processes killed for memory']] },

  // disk
  { name: 'df', cat: 'disk', desc: 'Free space on each disk.', ex: [['df -h', 'Human-readable sizes'], ['df -i', 'Free inodes (a full inode table also blocks writes)']] },
  { name: 'du', cat: 'disk', desc: 'How much space files and folders use.', ex: [
    ['du -sh /var/log', 'Total size of a folder'],
    ['du -h --max-depth=1 / 2>/dev/null | sort -h', 'Which top-level folder is biggest'],
    ['ncdu /', 'Interactive explorer (install ncdu)'],
  ] },
  { name: 'lsblk', cat: 'disk', desc: 'Disks and partitions.', ex: [['lsblk -f', 'With file systems, labels and mount points']] },
  { name: 'mount', cat: 'disk', desc: 'Attach a file system.', ex: [
    ['sudo mount /dev/sdb1 /mnt/data', 'Mount a partition'],
    ['sudo umount /mnt/data', 'Unmount it'],
    ['findmnt', 'Tree of everything mounted'],
  ] },
  { name: 'dd', cat: 'disk', desc: 'Low-level copy. Writing to the wrong device destroys it.', ex: [
    ['sudo dd if=ubuntu.iso of=/dev/sdX bs=4M status=progress conv=fsync', 'Write an image to a USB stick — check sdX with lsblk first', true],
  ] },

  // net
  { name: 'ip', cat: 'net', desc: 'Network interfaces, addresses and routes.', aka: 'ifconfig', ex: [
    ['ip -br a', 'Every interface and its IP, one line each'],
    ['ip route', 'Routing table and default gateway'],
    ['ip link set eth0 up', 'Bring an interface up'],
  ] },
  { name: 'ss', cat: 'net', desc: 'Open ports and connections.', aka: 'netstat', ex: [
    ['sudo ss -tulpn', 'What is listening, on which port, by which process'],
    ['ss -s', 'Summary of connections'],
  ] },
  { name: 'ping', cat: 'net', desc: 'Check that a host answers.', ex: [['ping -c 4 example.com', 'Send 4 pings then stop']] },
  { name: 'curl', cat: 'net', desc: 'Make HTTP requests.', ex: [
    ['curl -I https://example.com', 'Response headers only'],
    ['curl -sSL https://example.com/file -o file', 'Download, following redirects'],
    ['curl -X POST -H "Content-Type: application/json" -d \'{"a":1}\' https://api.example.com', 'POST JSON'],
    ['curl -w "%{http_code} %{time_total}s\\n" -o /dev/null -s https://example.com', 'Status code and total time'],
  ] },
  { name: 'wget', cat: 'net', desc: 'Download files.', ex: [['wget https://example.com/file.tar.gz', 'Download a file'], ['wget -c URL', 'Resume a broken download']] },
  { name: 'dig', cat: 'net', desc: 'Look up DNS records.', aka: 'nslookup host', ex: [
    ['dig +short example.com', 'Just the IP addresses'],
    ['dig MX example.com', 'Mail servers'],
    ['dig @1.1.1.1 example.com', 'Ask a specific DNS server'],
  ] },
  { name: 'traceroute', cat: 'net', desc: 'The path packets take to a host.', aka: 'mtr tracepath', ex: [['traceroute example.com', 'Each hop on the way'], ['mtr example.com', 'Live, with packet loss per hop']] },
  { name: 'nc', cat: 'net', desc: 'Netcat: test whether a TCP port is reachable.', ex: [['nc -zv db.internal 5432', 'Is the port open?']] },
  { name: 'ufw', cat: 'net', desc: 'Simple firewall (Ubuntu).', ex: [
    ['sudo ufw allow OpenSSH', 'Allow SSH — do this BEFORE enabling, or you lock yourself out'],
    ['sudo ufw allow 80,443/tcp', 'Allow web traffic'],
    ['sudo ufw enable', 'Turn the firewall on', true],
    ['sudo ufw status verbose', 'Show the rules'],
  ] },

  // remote
  { name: 'ssh', cat: 'remote', desc: 'Log in to another machine securely.', ex: [
    ['ssh user@server', 'Connect'],
    ['ssh -i ~/.ssh/key.pem -p 2222 user@server', 'Specific key and port'],
    ['ssh -L 5432:localhost:5432 user@server', 'Tunnel: reach the server’s port 5432 on your localhost:5432'],
    ['ssh-keygen -t ed25519 -C "you@example.com"', 'Create a key pair'],
    ['ssh-copy-id user@server', 'Install your public key on the server'],
  ] },
  { name: 'scp', cat: 'remote', desc: 'Copy files over SSH.', ex: [
    ['scp file.txt user@server:/tmp/', 'Upload'],
    ['scp user@server:/var/log/app.log .', 'Download'],
    ['scp -r dist/ user@server:/var/www/site/', 'Copy a folder'],
  ] },
  { name: 'rsync', cat: 'remote', desc: 'Sync folders efficiently — only changes are sent.', ex: [
    ['rsync -avz dist/ user@server:/var/www/site/', 'Upload a folder (the trailing / means “contents of”)'],
    ['rsync -avz --delete src/ backup/', 'Mirror exactly, removing extra files at the destination', true],
    ['rsync -avzn src/ dest/', 'Dry run: show what would change'],
  ] },

  // archive
  { name: 'tar', cat: 'archive', desc: 'Pack and unpack .tar, .tar.gz and .tar.xz archives.', ex: [
    ['tar -czf backup.tar.gz folder/', 'Create a gzip-compressed archive'],
    ['tar -xzf backup.tar.gz', 'Extract it here'],
    ['tar -xf archive.tar.xz -C /opt', 'Extract into another folder (format auto-detected)'],
    ['tar -tzf backup.tar.gz', 'List contents without extracting'],
  ] },
  { name: 'gzip', cat: 'archive', desc: 'Compress single files.', ex: [['gzip big.log', 'Replace with big.log.gz'], ['gunzip big.log.gz', 'Decompress'], ['zcat big.log.gz | grep error', 'Search without decompressing to disk']] },
  { name: 'zip', cat: 'archive', desc: 'Create and extract .zip files.', aka: 'unzip', ex: [['zip -r site.zip site/', 'Zip a folder'], ['unzip site.zip -d site', 'Extract into a folder'], ['unzip -l site.zip', 'List contents']] },

  // pkg
  { name: 'apt', cat: 'pkg', desc: 'Install software on Debian and Ubuntu.', ex: [
    ['sudo apt update && sudo apt upgrade', 'Refresh the package list, then upgrade everything'],
    ['sudo apt install nginx', 'Install a package'],
    ['sudo apt remove nginx', 'Uninstall (keeps config; purge removes it too)'],
    ['apt search redis', 'Search'],
    ['sudo apt autoremove', 'Remove packages nothing needs any more'],
  ] },
  { name: 'dnf', cat: 'pkg', desc: 'Install software on Fedora, RHEL, Rocky and Alma Linux.', aka: 'yum', ex: [
    ['sudo dnf upgrade', 'Upgrade everything'],
    ['sudo dnf install nginx', 'Install'],
    ['dnf provides /usr/bin/dig', 'Which package contains a file'],
  ] },

  // svc
  { name: 'systemctl', cat: 'svc', desc: 'Start, stop and inspect services (systemd).', ex: [
    ['sudo systemctl status nginx', 'Is it running? Recent log lines too'],
    ['sudo systemctl restart nginx', 'Restart'],
    ['sudo systemctl reload nginx', 'Reload config without dropping connections'],
    ['sudo systemctl enable --now redis', 'Start now and on every boot'],
    ['systemctl list-units --type=service --state=failed', 'Services that failed'],
  ] },
  { name: 'journalctl', cat: 'svc', desc: 'Read systemd logs.', ex: [
    ['journalctl -u nginx -f', 'Follow one service’s log'],
    ['journalctl -u app --since "1 hour ago"', 'Recent entries only'],
    ['journalctl -p err -b', 'Errors since the last boot'],
    ['sudo journalctl --vacuum-size=500M', 'Shrink stored logs to 500 MB'],
  ] },
  { name: 'crontab', cat: 'svc', desc: 'Schedule recurring commands.', ex: [
    ['crontab -e', 'Edit your scheduled jobs'],
    ['crontab -l', 'List them'],
    ['*/5 * * * * /opt/app/check.sh >> /var/log/check.log 2>&1', 'A line: every 5 minutes, with logging'],
  ] },

  // users
  { name: 'whoami', cat: 'users', desc: 'Who you are logged in as.', aka: 'id groups', ex: [['whoami', 'Your username'], ['id', 'User id, group id and all groups']] },
  { name: 'useradd', cat: 'users', desc: 'Create users (adduser is the friendlier Debian version).', aka: 'adduser', ex: [
    ['sudo adduser deploy', 'Create a user interactively (Debian/Ubuntu)'],
    ['sudo useradd -m -s /bin/bash deploy', 'Create with a home folder and bash'],
    ['sudo passwd deploy', 'Set their password'],
  ] },
  { name: 'usermod', cat: 'users', desc: 'Change a user, e.g. add them to groups.', ex: [
    ['sudo usermod -aG sudo deploy', 'Give admin rights (wheel on Fedora/RHEL); -a keeps existing groups'],
    ['sudo usermod -aG docker $USER', 'Use Docker without sudo (log out and back in)'],
  ] },
  { name: 'su', cat: 'users', desc: 'Switch to another user.', ex: [['su - deploy', 'Become deploy with their environment']] },

  // shell
  { name: 'man', cat: 'shell', desc: 'The manual for any command.', ex: [['man tar', 'Read the manual (q quits, / searches)'], ['tar --help', 'Short help'], ['tldr tar', 'Community examples (install tldr)']] },
  { name: 'history', cat: 'shell', desc: 'Commands you ran before.', ex: [['history | grep ssh', 'Find a past command'], ['!!', 'Run the last command again'], ['Ctrl+R', 'Search history interactively as you type']] },
  { name: 'alias', cat: 'shell', desc: 'Shortcuts for long commands.', ex: [['alias ll="ls -lah"', 'Create one (add to ~/.bashrc to keep it)'], ['alias', 'List all']] },
  { name: 'export', cat: 'shell', desc: 'Set environment variables for this shell and its children.', ex: [['export NODE_ENV=production', 'Set a variable'], ['export PATH="$HOME/.local/bin:$PATH"', 'Add a folder to PATH']] },
  { name: 'watch', cat: 'shell', desc: 'Re-run a command every few seconds.', ex: [['watch -n 2 df -h', 'Refresh disk usage every 2 seconds'], ['watch -d "ss -s"', 'Highlight what changed']] },
  { name: 'redirection', cat: 'shell', desc: 'Send output to files and other commands.', aka: '> >> 2>&1 pipe | /dev/null', ex: [
    ['cmd > out.txt', 'Write output to a file (overwrites)'],
    ['cmd >> out.txt', 'Append'],
    ['cmd > out.log 2>&1', 'Errors to the same file'],
    ['cmd 2>/dev/null', 'Hide errors'],
    ['cmd1 | cmd2', 'Pipe: output of one becomes input of the next'],
  ] },
];
