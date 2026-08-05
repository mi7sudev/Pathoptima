#!/bin/bash
# Respawn next dev if it dies
cd /home/z/my-project
while true; do
  echo "[$(date)] Starting next dev..." >> /home/z/my-project/dev.log
  ./node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev.log 2>&1
  EXIT_CODE=$?
  echo "[$(date)] next dev exited with code $EXIT_CODE, restarting in 3s..." >> /home/z/my-project/dev.log
  sleep 3
done
