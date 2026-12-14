#!/bin/bash
# AUGE Loja - backup diario: catalogo, pedidos, uploads e .env do conteiner.
# Roda no servidor (Cron do aaPanel, root, 1x/dia). Mantem os ultimos 14 dias.
set -u
DEST="/root/auge-backups"
mkdir -p "$DEST"
STAMP=$(date '+%Y%m%d-%H%M')
TMP=$(mktemp -d)
docker cp auge-loja:/app/server/data "$TMP/data" 2>/dev/null
docker cp auge-loja:/app/public/uploads "$TMP/uploads" 2>/dev/null
docker cp auge-loja:/app/.env "$TMP/env" 2>/dev/null
tar -czf "$DEST/auge-backup-$STAMP.tar.gz" -C "$TMP" . 2>/dev/null
chmod 600 "$DEST/auge-backup-$STAMP.tar.gz"
rm -rf "$TMP"
ls -t "$DEST"/auge-backup-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
echo "BACKUP_OK $STAMP $(du -h "$DEST/auge-backup-$STAMP.tar.gz" | cut -f1)"
