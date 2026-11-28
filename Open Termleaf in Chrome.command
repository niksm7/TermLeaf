#!/bin/zsh
cd "${0:A:h}" || exit 1
if ! curl -fsS http://127.0.0.1:4176/app.webmanifest | grep -q 'Termleaf Study Notebook'; then
  /usr/bin/python3 tools/serve-local.py &
  server=$!
  trap 'kill "$server" 2>/dev/null' EXIT
  for attempt in {1..40}; do
    curl -fsS http://127.0.0.1:4176/app.webmanifest 2>/dev/null | grep -q 'Termleaf Study Notebook' && break
    sleep 0.15
  done
fi
if curl -fsS http://127.0.0.1:4176/app.webmanifest | grep -q 'Termleaf Study Notebook'; then
  open -a 'Google Chrome' http://localhost:4176/open-study-desk.html
  [[ -n "$server" ]] && wait "$server"
else
  print 'Another app is using the Termleaf port. Close that app, then open Termleaf again.'
  read -k 1
fi
