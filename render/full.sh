cd /home/claude/render; rm -f done
B=/home/claude/blv/bin/python
for n in homes summers hardreset mise parasol; do $B scene.py $n full 1 64 >/tmp/f-$n.log 2>&1; $B scene.py $n black 1 32 >/tmp/b-$n.log 2>&1; echo $n $(date +%T) >> prog; done
for n in homes summers parasol hardreset; do $B scene.py plate-$n full 1 48 >/tmp/p-$n.log 2>&1; echo plate-$n $(date +%T) >> prog; done
touch done
