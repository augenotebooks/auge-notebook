#!/bin/bash
# AUGE Loja - auto-deploy: roda no servidor (Cron do aaPanel, como root, a cada 5 min).
# Repo oficial do site: augenotebooks/auge-notebook (o repo 'auge' antigo esta incompleto).
# Baixa o GitHub, e se houver commit novo, copia os arquivos para o conteiner
# auge-loja, refaz o build e reinicia o conteiner.
# NUNCA copia server/data nem public/uploads: ali ficam estoque e uploads reais.
set -u
REPO="augenotebooks/auge-notebook"
REPO_DIR="/root/auge-deploy"
LAST_FILE="/root/auge-deploy-last-sha"
LOG="/var/log/auge-deploy.log"
echo "$(date '+%F %T') verificando GitHub ($REPO)..." >> "$LOG"
GIT_AUTH=()
if [ -s /root/.auge-github-token ]; then
  TOKEN=$(cat /root/.auge-github-token)
  GIT_AUTH=(-c "http.https://github.com/.extraheader=AUTHORIZATION: basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)")
  unset TOKEN
fi
if [ ! -d "$REPO_DIR/.git" ]; then
  rm -rf "$REPO_DIR"
  git "${GIT_AUTH[@]}" clone --depth 1 "https://github.com/$REPO.git" "$REPO_DIR" >> "$LOG" 2>&1 || exit 1
fi
cd "$REPO_DIR" || exit 1
# Repositorio privado: se existir /root/.auge-github-token (600), usa o token
# so no cabecalho da requisicao, sem gravar no remote nem no log.
GIT_AUTH=()
if [ -s /root/.auge-github-token ]; then
  TOKEN=$(cat /root/.auge-github-token)
  GIT_AUTH=(-c "http.https://github.com/.extraheader=AUTHORIZATION: basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)")
  unset TOKEN
fi
git "${GIT_AUTH[@]}" fetch origin main >> "$LOG" 2>&1
git remote set-url origin "https://github.com/$REPO.git" >> "$LOG" 2>&1
NEW_SHA=$(git rev-parse origin/main)
OLD_SHA=$(cat "$LAST_FILE" 2>/dev/null || echo "")
if [ "$NEW_SHA" = "$OLD_SHA" ]; then
  echo "$(date '+%F %T') sem mudanca ($NEW_SHA)" >> "$LOG"
  exit 0
fi
echo "$(date '+%F %T') novo commit $NEW_SHA, atualizando..." >> "$LOG"
git reset --hard origin/main >> "$LOG" 2>&1 || exit 1
# O reset pode ter atualizado este script. O bash le o arquivo aos poucos,
# entao sem reexecutar o resto rodaria a versao antiga (foi assim que o
# deploy b53b0b62 nao instalou o nodemailer). Reexecuta a versao nova a
# partir de uma copia estavel, uma unica vez, para a mudanca valer ja
# neste ciclo.
if [ "${AUTO_DEPLOY_REEXEC:-}" != "1" ]; then
  cp "$REPO_DIR/deploy/auto-deploy.sh" /tmp/auto-deploy-run.sh >> "$LOG" 2>&1 || exit 1
  AUTO_DEPLOY_REEXEC=1 exec bash /tmp/auto-deploy-run.sh
fi
docker cp "$REPO_DIR/index.html" auge-loja:/app/index.html >> "$LOG" 2>&1
if [ -d "$REPO_DIR/src" ]; then
  # copiar o CONTEUDO de src (src/.) — copiar o diretorio criaria /app/src/src
  # e o build usaria o codigo antigo, como aconteceu no deploy 15f1807
  docker cp "$REPO_DIR/src/." auge-loja:/app/src/ >> "$LOG" 2>&1
fi
# server: so os arquivos .ts da raiz, nunca a pasta data (estoque)
for f in "$REPO_DIR"/server/*.ts; do
  [ -e "$f" ] && docker cp "$f" auge-loja:/app/server/ >> "$LOG" 2>&1
done
# server.ts da raiz: e o arquivo que o processo executa ("node server.ts").
# Sem ele, mudancas no backend nao chegam ao conteiner (foi o que deixou
# o /api/checkout/shipping-quote em 404 no deploy b53b0b62).
if [ -f "$REPO_DIR/server.ts" ]; then
  docker cp "$REPO_DIR/server.ts" auge-loja:/app/server.ts >> "$LOG" 2>&1
fi
if [ -d "$REPO_DIR/public" ]; then
  docker exec -u root auge-loja sh -c 'rm -rf /tmp/public-new && mkdir -p /tmp/public-new' >> "$LOG" 2>&1
  docker cp "$REPO_DIR/public/." auge-loja:/tmp/public-new/ >> "$LOG" 2>&1
  docker exec -u root auge-loja sh -c 'rm -rf /tmp/public-new/uploads; cp -r /tmp/public-new/. /app/public/; rm -rf /tmp/public-new' >> "$LOG" 2>&1
fi
# package.json: sincronizar e instalar dependencias quando mudar (ex.:
# nodemailer, usado pelo e-mail de venda). O npm install roda SOMENTE
# quando o package.json mudou, comparado pelo checksum do arquivo dentro
# do conteiner — sem isso o servidor quebraria ao importar a dependencia
# nova, porque o deploy nao copiava o package.json nem instalava nada.
if [ -f "$REPO_DIR/package.json" ]; then
  OLD_PKG_SUM=$(docker exec auge-loja sha256sum /app/package.json 2>/dev/null | cut -d' ' -f1 || echo "")
  NEW_PKG_SUM=$(sha256sum "$REPO_DIR/package.json" | cut -d' ' -f1)
  docker cp "$REPO_DIR/package.json" auge-loja:/app/package.json >> "$LOG" 2>&1
  if [ "$OLD_PKG_SUM" != "$NEW_PKG_SUM" ]; then
    echo "$(date '+%F %T') package.json alterado, instalando dependencias..." >> "$LOG"
    # --legacy-peer-deps: o package.json do repo tem um conflito pre-existente
    # de peer (vite 8.4 pede esbuild ^0.27||^0.28, o repo fixa esbuild ^0.25)
    # e o `npm install` puro falha com ERESOLVE. Com legacy-peer-deps a
    # instalacao conclui e o build continua usando o esbuild ja instalado.
    docker exec -u root auge-loja npm install --legacy-peer-deps --no-audit --no-fund >> "$LOG" 2>&1 || { echo "npm install falhou" >> "$LOG"; exit 1; }
  fi
fi
docker exec -u root auge-loja npm run build >> "$LOG" 2>&1 || { echo "build falhou" >> "$LOG"; exit 1; }
docker exec -u root auge-loja sh -c 'cp -r /app/src/assets/images /app/dist/src/assets/ 2>/dev/null; chown -R node:node /app/dist 2>/dev/null; true' >> "$LOG" 2>&1
docker restart auge-loja >> "$LOG" 2>&1
echo "$NEW_SHA" > "$LAST_FILE"
echo "$(date '+%F %T') deploy concluido: $NEW_SHA" >> "$LOG"
