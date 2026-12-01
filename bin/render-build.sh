#!/usr/bin/env bash
# Render build command (see render.yaml). Render's free plan has no pre-deploy
# step, so migrations run here, against the external Neon database.
set -o errexit

# Render images ship a `bun` wrapper with no Bun behind it, and ExecJS (used by
# terser during assets:precompile) prefers Bun over Node, so pin it to Node.
export EXECJS_RUNTIME=Node

bundle install
# webpack/babel are devDependencies; postinstall runs `npm run build`
npm ci --include=dev
bundle exec rails assets:precompile
bundle exec rails assets:clean
bundle exec rails db:migrate
bundle exec rails db:seed
