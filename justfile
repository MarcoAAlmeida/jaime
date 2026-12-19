# Shortcuts for the development environment in localdev/.
# Each one is a plain docker compose command, so `just` is optional.

set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

compose := "docker compose -f localdev/docker-compose.yaml"

# List the recipes
default:
    @just --list

# Build and start every service, or just one, and wait until it's ready
up *service:
    {{compose}} up -d --build --wait {{service}}

# Stop every service, or just one
down *service:
    {{compose}} down {{service}}

# Follow the logs of every service, or just one
logs *service:
    {{compose}} logs -f --tail 100 {{service}}

# Show what is running
ps:
    {{compose}} ps

# Open a shell inside a service
sh service="site":
    {{compose}} exec {{service}} sh

# Stop everything and wipe the packages and local database in Docker
[confirm("Wipe the local database and installed packages in Docker? Your files stay. [y/N]")]
reset:
    {{compose}} down --volumes
