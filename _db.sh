V="node /data/data/com.termux/files/usr/lib/node_modules/vercel/dist/vc.js"
read -rsp "DATABASE_URL (Neon): " a </dev/tty; echo
a=$(printf '%s' "$a" | tr -d '\r\n ')
case "$a" in postgres*://*) ;; *) echo "ERROR: no empieza con postgresql://"; exit 1;; esac
printf '%s' "$a" | $V env add DATABASE_URL production && echo "OK DATABASE_URL"
$V env pull .env.vercel --environment production --yes >/dev/null 2>&1
echo "WA => $(grep NEXT_PUBLIC_WA .env.vercel)"
rm -f .env.vercel
n=$($V env ls 2>/dev/null | grep -cE 'DATABASE_URL|ADMIN_PASSWORD|SESSION_SECRET|CLOUDINARY_|NEXT_PUBLIC_WA')
echo "variables: $n/7"
if [ "$n" = "7" ]; then
  git add -A
  git commit --allow-empty -m "redeploy: tomar variables de entorno"
  git push origin main
  sleep 8
  $V ls | head -8
fi
