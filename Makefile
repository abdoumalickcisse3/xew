# Les mêmes commandes qu'avicare-platform.
.PHONY: help up down logs test-db backend-run backend-test backend-package web-dev web-build web-test mobile-ios mobile-android mobile-test contract sample
COMPOSE = docker compose -f infra/docker-compose.yml

help: ## Affiche cette aide
	@grep -hE '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed -E 's/:[^#]*## /\t/' | expand -t 18

up: ## Lance la base de données
	$(COMPOSE) up -d --wait
down: ## Arrête la base de données, sans l'effacer
	$(COMPOSE) down
logs: ## Suit le journal de la base de données
	$(COMPOSE) logs -f
test-db: up ## Crée la base des essais, une seule fois
	$(COMPOSE) exec postgres createdb -U xew xew_test

backend-run: ## Lance le backend
	cd backend && mvn -q install -DskipTests -pl xew-app -am && mvn spring-boot:run -pl xew-app
backend-test: ## Essais, règles d'architecture et contrat
	cd backend && mvn verify
backend-package: ## Fabrique le backend sans les essais
	cd backend && mvn -q package -DskipTests

web-dev: web/node_modules ## Lance le site
	cd web && npm run dev
web-build: web/node_modules ## Fabrique le site
	cd web && npm run build
web-test: web/node_modules ## Types et essais du site
	cd web && npm run types && npm test

mobile-ios: mobile/node_modules ## Lance l'application sur iPhone
	cd mobile && npm run ios
mobile-android: mobile/node_modules ## Lance l'application sur Android
	cd mobile && npm run android
mobile-test: mobile/node_modules ## Types et essais de l'application
	cd mobile && npm run types && npm test

contract: ## Met à jour le contrat de l'API et ses types
	cd backend && mvn test -pl xew-app -am -Dtest=ApiContractTest -Dsurefire.failIfNoSpecifiedTests=false -DargLine=-Dxew.contract.write=true
	cd web && npm run contract
	cd mobile && npm run contract
sample: ## Crée une fête inventée et donne son adresse
	./scripts/create-sample-event.sh

# Réinstalle seulement quand la liste des bibliothèques a changé.
%/node_modules: %/package-lock.json
	cd $* && npm ci
	@touch $@
