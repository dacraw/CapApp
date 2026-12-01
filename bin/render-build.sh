#!/usr/bin/env bash
# Render build command (see render.yaml). Render's free plan has no pre-deploy
# step, so migrations run here, against the external Neon database.
set -o errexit

bundle install
# webpack/babel are devDependencies; postinstall runs `npm run build`
npm ci --include=dev
bundle exec rails assets:precompile
bundle exec rails assets:clean
bundle exec rails db:migrate
bundle exec rails db:seed
