This document is automatically generated from Clever Tools and Clever Cloud API. It covers all Clever Tools commands and options. Use it to better understand this CLI and its capabilities or to train/use LLMs, AI-assisted IDEs.

To use Clever Tools, you need:
- A Clever Cloud account, create one at https://console.clever-cloud.com/
- The Clever Tools CLI installed, see installation instructions below

In CI/CD pipelines or for one-off usage, you can use it through `npx` or `npm exec`:

```bash
# Set/Export CLEVER_TOKEN and CLEVER_SECRET to login with a given account
# --yes is used to skip the interactive prompts
npx --yes clever-tools@latest version
```

You'll also need:

- To be logged in with `clever login` command (you'll get a `$HOME/.config/clever-cloud/clever-tools.json` file)
- git installed on your system and properly configured
- A local git repository with at least one commit to deploy your application

To control an application with Clever Tools, it must be linked to a local directory (a `.clever.json` file is present, containing its `app_id`, `name`, `local alias`, `org_id`, `deploy_url`, `git_ssh_url`). You can target an application on most commands with `--app app_id_or_name` option.

## How to install Clever Tools

Clever Tools is available as a npm package, through package managers, or as a standalone binary on many systems:



### Node.js

Clever Tools is available as [a npm package](https://www.npmjs.com/package/clever-tools):

#### npm

```
npm install -g clever-tools
```

#### pnpm

```
pnpm add -g clever-tools
```

#### Bun

```
bun add -g clever-tools
```

#### Yarn

```
yarn global add clever-tools
```

### GNU/Linux

#### Arch Linux (AUR)

If you use Arch Linux, install Clever Tools from AUR. Two packages are available, they provide the same `clever` command and cannot be installed side by side:

- [`clever-tools`](https://aur.archlinux.org/packages/clever-tools/): the Node.js flavor, it runs on the `nodejs` package of your system
- [`clever-tools-bin`](https://aur.archlinux.org/packages/clever-tools-bin/): a self-contained binary, with no runtime dependency

If you use an AUR helper like `yay`, run:

```
yay -S clever-tools
```

Or, for the self-contained binary:

```
yay -S clever-tools-bin
```

#### CentOS/Fedora (.rpm)

If you use a GNU/Linux distribution that uses `.rpm` packages like CentOS or Fedora, run:

```
curl -s https://clever-tools.clever-cloud.com/repos/cc-nexus-rpm.repo > /etc/yum.repos.d/cc-nexus-rpm.repo
yum update
yum install clever-tools
```

> [!TIP]
> The `.rpm` packages are hosted on Clever Cloud's public Nexus instance available at [https://nexus.clever-cloud.com](https://nexus.clever-cloud.com)

#### Debian/Ubuntu (.deb)

If you use a GNU/Linux distribution that uses `.deb` packages like Debian or Ubuntu, run:

```
curl -fsSL https://clever-tools.clever-cloud.com/gpg/cc-nexus-deb.public.gpg.key | gpg --dearmor -o /usr/share/keyrings/cc-nexus-deb.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/cc-nexus-deb.gpg] https://nexus.clever-cloud.com/repository/deb stable main" | tee -a /etc/apt/sources.list
apt update
apt install clever-tools
```

> [!TIP]
> The `.deb` packages are hosted on Clever Cloud's public Nexus instance available at [https://nexus.clever-cloud.com](https://nexus.clever-cloud.com). \
> Our PGP key is required to trust the repository

#### Exherbo

If you are using Exherbo, run:

```
cave resolve repository/CleverCloud -zx1
cave resolve clever-tools-bin -zx
```

#### Other distributions (.tar.gz)

If you use another GNU/Linux distribution, download the `.tar.gz` archive and extract the binary in your `PATH`:

```
curl -O https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_linux.tar.gz
tar xvzf clever-tools-latest_linux.tar.gz
cp clever-tools-latest_linux/clever ~/.local/bin/
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_linux.tar.gz](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_linux.tar.gz). \
>  Retrieve any release by replacing `latest` (path and filename) with the version number you need.

### macOS

We only provide macOS packages for Apple Silicon processors. On an Intel Mac, prefer using `npm` release.

#### Homebrew

If you use macOS and you have [Homebrew](https://brew.sh) installed, run:

```
brew install CleverCloud/homebrew-tap/clever-tools
```

#### Binary (.tar.gz)

If you use macOS, but you don't have [Homebrew](https://brew.sh) installed, download the `.tar.gz` archive and extract the binary in your `PATH`:

```
curl -O https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_macos.tar.gz
tar xvzf clever-tools-latest_macos.tar.gz
cp clever-tools-latest_macos/clever ~/.local/bin/
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_macos.tar.gz](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_macos.tar.gz). \
> Retrieve any release by replacing `latest` (path and filename) with the version number you need.

### Windows

#### WinGet

If you use Windows run in a terminal:

```
winget install CleverTools
```

#### Binary (.zip)

You can also download the `.zip` archive and extract the binary in your `PATH`:

```PowerShell
Invoke-WebRequest https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_win.zip -OutFile clever-tools-latest_win.zip
Expand-Archive .\clever-tools-latest_win.zip -DestinationPath .
$env:PATH += ";$(Resolve-Path .\clever-tools-latest_win\)"
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_win.zip](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_win.zip). \
> Retrieve any release by replacing `latest` (path and filename) with the version number you need.

### Docker

If you are using docker, use the image provided [here](https://hub.docker.com/r/clevercloud/clever-tools/).

```
docker pull clevercloud/clever-tools
docker run --rm clever-tools <command>
```

#### Dockerfile

In your `Dockerfile` copy `clever-tools` from the image itself with a simple one liner:

```Dockerfile
COPY --from=clevercloud/clever-tools /bin/clever /usr/local/bin/clever
```

### Mise package manager

If you use [Mise](https://mise.jdx.dev), install Clever Tools globally from its GitHub releases through the [GitHub backend](https://mise.jdx.dev/dev-tools/backends/github.html):

```
mise use -g github:CleverCloud/clever-tools
```

To install a specific version globally, add it after `@`:

```
mise use -g github:CleverCloud/clever-tools@5.2.0
```

Mise selects the release archive for your operating system. These binaries target x64 on Linux and Windows, and Apple Silicon on macOS; for other architectures, use the npm package.

To pin a version for a project, add it to its `mise.toml`:

```toml
[tools]
"github:CleverCloud/clever-tools" = "5.2.0"
```

### Nix package manager

If you are using Nix on NixOS or any other compatible system, the package is available in both `stable` and `unstable` channels. Follow [these instructions](https://search.nixos.org/packages?channel=unstable&show=clever-tools&from=0&size=50&sort=relevance&type=packages&query=clever-tools).

## Application types and zones

You can deploy applications on Clever Cloud with the following runtimes type: `docker`, `dotnet`, `elixir`, `frankenphp`, `go`, `gradle`, `haskell`, `jar`, `linux`, `maven`, `meteor`, `node`, `php`, `play1`, `play2`, `python`, `ruby`, `rust`, `sbt`, `static`, `static-apache`, `v`, `war`

Available flavors: `pico`, `nano`, `XS`, `S`, `M`, `L`, `XL`, `2XL`, `3XL`

Flavor `pico` is not available for: `docker`, `frankenphp`, `php`, `static-apache`

Applications deployment zones (region): `par`, `parhds`, `fr-north-hds`, `grahds`, `ldn`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

## Add-on providers, plans and zones (region)

- `addon-matomo`:
  - plans: `base`
  - zones: `par`, `mtl`, `rbx`, `scw`, `sgp`, `syd`, `wsw`

- `addon-pulsar`:
  - plans: `beta`
  - zones: `par`, `parhds`

- `azimutt`:
  - plans: `free`, `solo`, `team`, `team-2`, `team-3`, `team-4`, `team-5`, `enterprise`
  - zones: `par`

- `cellar-addon`:
  - plans: `S`
  - zones: `par`, `parhds`, `fr-north-hds`, `rbxhds`

- `config-provider`:
  - plans: `std`
  - zones: `par`, `parhds`

- `es-addon`:
  - plans: `xs`, `s`, `m`, `l`, `xl`, `xxl`, `xxxl`, `4xl`, `5xl`
  - zones: `par`, `parhds`, `grahds`, `ldn`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

- `fs-bucket`:
  - plans: `s`
  - zones: `par`, `ldn`, `mtl`, `rbx`, `scw`, `sgp`, `syd`, `wsw`

- `jenkins`:
  - plans: `XS`, `S`, `M`, `L`, `XL`
  - zones: `par`, `grahds`, `ldn`, `rbxhds`, `scw`

- `keycloak`:
  - plans: `base`
  - zones: `par`, `mtl`, `rbx`, `scw`, `sgp`, `syd`, `wsw`

- `kv`:
  - plans: `base`
  - zones: `par`

- `mailpace`:
  - plans: `clever_solo`, `clever_scaling_10`, `clever_scaling_20`, `clever_scaling_30`, `clever_scaling_40`, `clever_scaling_50`, `clever_scaling_70`, `clever_scaling_100`
  - zones: `par`

- `metabase`:
  - plans: `base`
  - zones: `par`, `fr-north-hds`, `grahds`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

- `mongodb-addon`:
  - plans: `xs_sml`, `xs_med`, `xs_big`, `s_sml`, `s_med`, `s_big`, `s_hug`, `m_sml`, `m_med`, `m_big`, `m_hug`, `l_sml`, `l_med`, `l_big`, `xl_sml`, `xl_med`, `xl_big`, `xxl_sml`, `xxl_med`, `xxl_big`
  - zones: `par`, `ldn`, `mtl`, `rbx`, `scw`, `sgp`, `syd`, `wsw`

- `mysql-addon`:
  - plans: `dev`, `xxs_sml`, `xxs_med`, `xxs_big`, `xs_tny`, `xs_sml`, `xs_med`, `xs_big`, `s_sml`, `s_med`, `s_big`, `m_sml`, `m_med`, `m_big`, `l_sml`, `l_med`, `l_big`, `xl_sml`, `xl_med`, `xl_big`, `xxl_sml`, `xxl_med`, `xxl_big`, `xxl_hug`
  - zones: `par`, `parhds`, `grahds`, `ldn`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

- `openvisio`:
  - plans: `visio-seats-yearly`, `visio-seats-monthly`, `visio-plan-1`, `visio-packs-yearly`, `visio-packs-monthly`
  - zones: `par`

- `otoroshi`:
  - plans: `base`
  - zones: `par`, `fr-north-hds`, `grahds`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

- `postgresql-addon`:
  - plans: `dev`, `xxs_tny`, `xxs_sml`, `xxs_med`, `xxs_big`, `xxs_hug`, `xxs_gnt`, `xs_tny`, `xxs_tit`, `xs_sml`, `xs_med`, `xs_big`, `xs_hug`, `xs_gnt`, `s_tny`, `s_sml`, `s_med`, `s_big`, `xs_tit`, `s_hug`, `s_gnt`, `m_sml`, `m_med`, `m_big`, `s_tit`, `m_hug`, `m_gnt`, `l_sml`, `l_med`, `l_big`, `m_tit`, `l_hug`, `xl_sml`, `l_gnt`, `xl_med`, `xl_big`, `l_tit`, `xl_hug`, `xl_gnt`, `xxl_sml`, `xxl_med`, `xxl_big`, `xl_tit`, `xxl_hug`, `xxl_gnt`, `xxxl_sml`, `xxxl_med`, `xxxl_big`, `xxl_tit`, `4xl_sml`, `xxxl_hug`, `4xl_med`, `xxxl_gnt`, `4xl_big`, `5xl_sml`, `5xl_med`, `4xl_hug`, `6xl_sml`, `5xl_big`, `6xl_med`, `4xl_gnt`, `xxxl_tit`, `5xl_hug`, `6xl_big`, `6xl_hug`, `5xl_gnt`, `4xl_tit`, `6xl_gnt`, `5xl_tit`
  - zones: `par`, `parhds`, `grahds`, `ldn`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

- `redis-addon`:
  - plans: `s_mono`, `m_mono`, `l_mono`, `xl_mono`, `xxl_mono`, `xxxl_mono`, `xxxxl_mono`, `5xl_mono`, `6xl_mono`, `7xl_mono`
  - zones: `par`, `parhds`, `grahds`, `ldn`, `mtl`, `rbx`, `rbxhds`, `scw`, `sgp`, `syd`, `wsw`

Default deployment zone is `par`, default plan is the lowest available.

## accesslogs

**Description:** Fetch access logs

**Since:** 2.1.0

**Usage**
```
clever accesslogs [options]
```

**Options**
```
    --addon <addon-id>            Add-on ID or real ID
    --after, --since <after>      Fetch logs after this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
-a, --alias <alias>               Short name for the application
    --app <app-id|app-name>       Application to manage by its ID (or name, if unambiguous)
    --before, --until <before>    Fetch logs before this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
-F, --format <format>             Output format (clf only outputs HTTP access logs) (human, json, json-stream, clf) (default: human)
```

## activity

**Description:** Show last deployments of an application

**Since:** 0.2.3

**Usage**
```
clever activity [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-f, --follow                   Track new deployments in activity list
-F, --format <format>          Output format (human, json, json-stream) (default: human)
    --show-all                 Show all activity
```

## addon

**Description:** Manage add-ons

**Since:** 0.2.3

**Usage**
```
clever addon [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Only list the resources with this tag, repeat --tag to require several tags (experimental, enable with `clever features enable tags`)
```

### addon create

**Description:** Create an add-on

**Since:** 0.2.3

**Usage**
```
clever addon create <addon-provider> <addon-name> [options]
```

**Arguments**
```
addon-provider                          Add-on provider
addon-name                              Add-on name
```

**Options**
```
    --addon-version <addon-version>     The version to use for the add-on
-F, --format <format>                   Output format (human, json) (default: human)
-l, --link <alias>                      Link the created add-on to the app with the specified alias
    --option <option>                   Option to enable for the add-on. Multiple --option argument can be passed to enable multiple options
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-p, --plan <plan>                       Add-on plan, depends on the provider
-r, --region <region>                   Region to provision the add-on in, depends on the provider (default: par)
    --tag <tag>                         Tag to set, repeat --tag to set several tags (experimental, enable with `clever features enable tags`)
-y, --yes                               Skip confirmation even if the add-on is not free
```

### addon delete

**Description:** Delete an add-on

**Since:** 0.2.3

**Usage**
```
clever addon delete <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name                     Add-on ID (or name, if unambiguous)
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-y, --yes                               Skip confirmation prompts
```

### addon env

**Description:** List environment variables for an add-on

**Since:** 2.11.0

**Usage**
```
clever addon env <addon-id> [options]
```

**Arguments**
```
addon-id                                Add-on ID or real ID
```

**Options**
```
-F, --format <format>                   Output format (human, json, shell) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous) (deprecated, organisation is now resolved automatically)
```

### addon list

**Description:** List available add-ons

**Since:** 0.2.3

**Usage**
```
clever addon list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Only list the resources with this tag, repeat --tag to require several tags (experimental, enable with `clever features enable tags`)
```

### addon providers

**Description:** List available add-on providers

**Since:** 0.2.3

**Usage**
```
clever addon providers [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### addon providers show

**Description:** Show information about an add-on provider

**Since:** 0.2.3

**Usage**
```
clever addon providers show <addon-provider> [options]
```

**Arguments**
```
addon-provider                          Add-on provider
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### addon rename

**Description:** Rename an add-on

**Since:** 0.3.0

**Usage**
```
clever addon rename <addon-id|addon-name> <addon-name> [options]
```

**Arguments**
```
addon-id|addon-name                     Add-on ID (or name, if unambiguous)
addon-name                              Add-on name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## applications

**Description:** List linked applications

**Since:** 0.3.0

**Usage**
```
clever applications [options]
```

**Options**
```
-j, --json            Show result in JSON format
    --only-aliases    List only application aliases
```

### applications list

**Description:** List all applications

**Since:** 3.8.0

**Usage**
```
clever applications list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Only list the resources with this tag, repeat --tag to require several tags (experimental, enable with `clever features enable tags`)
```

## cancel-deploy

**Description:** Cancel an ongoing deployment

**Since:** 0.2.0

**Usage**
```
clever cancel-deploy [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## config

**Description:** Display or edit the configuration of your application

**Since:** 2.5.0

**Usage**
```
clever config [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### config get

**Description:** Display the current configuration

**Since:** 2.5.0

**Usage**
```
clever config get <configuration-name> [options]
```

**Arguments**
```
configuration-name             Configuration to manage: name, description, zero-downtime, sticky-sessions, cancel-on-push, force-https, or task
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### config set

**Description:** Edit one configuration setting

**Since:** 2.5.0

**Usage**
```
clever config set <configuration-name> <configuration-value> [options]
```

**Arguments**
```
configuration-name             Configuration to manage: name, description, zero-downtime, sticky-sessions, cancel-on-push, force-https, or task
configuration-value            The new value of the configuration
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### config update

**Description:** Edit multiple configuration settings at once

**Since:** 2.5.0

**Usage**
```
clever config update [options]
```

**Options**
```
-a, --alias <alias>                Short name for the application
    --app <app-id|app-name>        Application to manage by its ID (or name, if unambiguous)
    --description <description>    Set application description
    --disable-cancel-on-push       Disable cancel on push
    --disable-force-https          Disable force HTTPS redirection
    --disable-sticky-sessions      Disable sticky sessions
    --disable-task                 Disable application as Clever Task
    --disable-zero-downtime        Disable zero-downtime deployment
    --enable-cancel-on-push        Enable cancel on push
    --enable-force-https           Enable force HTTPS redirection
    --enable-sticky-sessions       Enable sticky sessions
    --enable-task                  Enable application as Clever Task
    --enable-zero-downtime         Enable zero-downtime deployment
    --name <name>                  Set application name
```

## config-provider

**Description:** Manage configuration providers

**Since:** 4.6.0

**Usage**
```
clever config-provider
```

### config-provider get

**Description:** List environment variables of a configuration provider

**Since:** 4.6.0

**Usage**
```
clever config-provider get <addon-id|config-provider-id|addon-name> [options]
```

**Arguments**
```
addon-id|config-provider-id|addon-name    Add-on ID, real ID (config_xxx) or name (if unambiguous)
```

**Options**
```
-F, --format <format>                     Output format (human, json, shell) (default: human)
```

### config-provider import

**Description:** Load environment variables from STDIN
(WARNING: this deletes all current variables and replaces them with the new list loaded from STDIN)

**Since:** 4.6.0

**Usage**
```
clever config-provider import <addon-id|config-provider-id|addon-name> [options]
```

**Arguments**
```
addon-id|config-provider-id|addon-name    Add-on ID, real ID (config_xxx) or name (if unambiguous)
```

**Options**
```
-F, --format <format>                     Input format (name-equals-value, json) (default: name-equals-value)
```

### config-provider list

**Description:** List configuration providers

**Since:** 4.6.0

**Usage**
```
clever config-provider list [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### config-provider open

**Description:** Open the configuration provider in Clever Cloud Console

**Since:** 4.6.0

**Usage**
```
clever config-provider open <addon-id|config-provider-id|addon-name>
```

**Arguments**
```
addon-id|config-provider-id|addon-name    Add-on ID, real ID (config_xxx) or name (if unambiguous)
```

### config-provider rm

**Description:** Remove an environment variable from a configuration provider

**Since:** 4.6.0

**Usage**
```
clever config-provider rm <addon-id|config-provider-id|addon-name> <variable-name>
```

**Arguments**
```
addon-id|config-provider-id|addon-name    Add-on ID, real ID (config_xxx) or name (if unambiguous)
variable-name                             Name of the environment variable
```

### config-provider set

**Description:** Add or update an environment variable named <variable-name> with the value <variable-value>

**Since:** 4.6.0

**Usage**
```
clever config-provider set <addon-id|config-provider-id|addon-name> <variable-name> <variable-value>
```

**Arguments**
```
addon-id|config-provider-id|addon-name    Add-on ID, real ID (config_xxx) or name (if unambiguous)
variable-name                             Name of the environment variable
variable-value                            Value of the environment variable
```

## console

**Description:** Open an application in the Console

**Since:** 1.0.0

**Usage**
```
clever console [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## create

**Description:** Create an application

**Since:** 0.2.0

**Usage**
```
clever create --type <instance-type> [<app-name>] [options]
```

**Arguments**
```
app-name                                Application name (current directory name is used if not specified) (optional)
```

**Options**
```
-t, --type <instance-type>              Instance type (required)
-a, --alias <alias>                     Short name for the application
-F, --format <format>                   Output format (human, json) (default: human)
    --github <owner/repo>               GitHub application to use for deployments
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-r, --region <zone>                     Region, can be 'par', 'parhds', 'grahds', 'rbx', 'rbxhds', 'scw', 'ldn', 'mtl', 'sgp', 'syd', 'wsw' (default: par)
    --tag <tag>                         Tag to set, repeat --tag to set several tags (experimental, enable with `clever features enable tags`)
-T, --task <command>                    The application launch as a task executing the given command, then stopped
```

## curl

**Description:** Query Clever Cloud's API using Clever Tools credentials

**Since:** 2.10.0

**Usage**
```
clever curl <url> [<curl-options>]
```

**Arguments**
```
url             URL of Clever Cloud's API to query
curl-options    Any options of curl, before or after the URL (e.g. -X POST, see curl --help) (optional)
```

## database

**Description:** Manage databases and backups

**Since:** 2.10.0

**Usage**
```
clever database
```

### database backups

**Description:** List available database backups

**Since:** 2.10.0

**Usage**
```
clever database backups <database-id|addon-id> [options]
```

**Arguments**
```
database-id|addon-id                    Any database ID (format: addon_UUID, postgresql_UUID, mysql_UUID, ...)
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous) (deprecated, organisation is now resolved automatically)
```

#### database backups download

**Description:** Download a database backup

**Since:** 2.10.0

**Usage**
```
clever database backups download <database-id|addon-id> <backup-id> [options]
```

**Arguments**
```
database-id|addon-id                    Any database ID (format: addon_UUID, postgresql_UUID, mysql_UUID, ...)
backup-id                               A Database backup ID (format: UUID)
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous) (deprecated, organisation is now resolved automatically)
    --output, --out <file-path>         Redirect the output of the command in a file
```

## delete

**Description:** Delete an application

**Since:** 0.7.0

**Usage**
```
clever delete [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-y, --yes                      Skip confirmation and delete the application directly
```

## deploy

**Description:** Deploy an application

**Since:** 0.2.0

**Usage**
```
clever deploy [options]
```

**Options**
```
-a, --alias <alias>                  Short name for the application
-b, --branch <branch>                Branch to push (current branch by default)
-e, --exit-on <step>                 Step at which the logs streaming is ended (deploy-start, deploy-end, never) (default: deploy-end)
    --follow                         Continue to follow logs after deployment has ended (deprecated, use `--exit-on never` instead)
-f, --force                          Force deploy even if it's not fast-forwardable
-q, --quiet                          Don't show logs during deployment
-p, --same-commit-policy <policy>    What to do when local and remote commit are identical (error, ignore, restart, rebuild) (default: error)
-t, --tag <tag>                      Tag to push (none by default)
```

## diag

**Description:** Diagnose the current installation (prints various informations for support)

**Since:** 1.6.0

**Usage**
```
clever diag [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

## domain

**Description:** Manage domain names for an application

**Since:** 0.2.0

**Usage**
```
clever domain [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

### domain add

**Description:** Add a domain name to an application

**Since:** 0.2.0

**Usage**
```
clever domain add <fqdn> [options]
```

**Arguments**
```
fqdn                           Domain name of the application
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### domain diag

**Description:** Check if domains associated to a specific app are properly configured

**Since:** 3.9.0

**Usage**
```
clever domain diag [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --filter <text>            Check only domains containing the provided text
-F, --format <format>          Output format (human, json) (default: human)
```

### domain favourite

**Description:** Manage the favourite domain name for an application

**Since:** 2.7.0

**Usage**
```
clever domain favourite [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

#### domain favourite set

**Description:** Set the favourite domain for an application

**Since:** 2.7.0

**Usage**
```
clever domain favourite set <fqdn> [options]
```

**Arguments**
```
fqdn                           Domain name of the application
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

#### domain favourite unset

**Description:** Unset the favourite domain for an application

**Since:** 2.7.0

**Usage**
```
clever domain favourite unset [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### domain overview

**Description:** Get an overview of all your domains (all orgs, all apps)

**Since:** 3.9.0

**Usage**
```
clever domain overview [options]
```

**Options**
```
    --filter <text>      Get only domains containing the provided text
-F, --format <format>    Output format (human, json) (default: human)
```

### domain rm

**Description:** Remove a domain name from an application

**Since:** 0.2.0

**Usage**
```
clever domain rm <fqdn> [options]
```

**Arguments**
```
fqdn                           Domain name of the application
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## drain

**Description:** Manage drains

**Since:** 0.9.0

**Usage**
```
clever drain [options]
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
    --type <drain-type>        Only list drains of this type (betterstack, datadog, elasticsearch, newrelic, ovh-tcp, raw-http, sekoia, splunk, syslog-tcp, syslog-udp)
```

### drain check

**Description:** Check that a drain's recipient is reachable and accepts deliveries

**Since:** 4.11.0

**Usage**
```
clever drain check <drain-id> [options]
```

**Arguments**
```
drain-id                       Drain ID
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

### drain create

**Description:** Create a drain

**Since:** 0.9.0

**Usage**
```
clever drain create
```

#### drain create betterstack

**Description:** Create a Better Stack drain

**Since:** 4.11.0

**Usage**
```
clever drain create betterstack --source-token <source-token> <drain-url> [options]
```

**Arguments**
```
drain-url                            Drain URL
```

**Options**
```
-t, --source-token <source-token>    Source token (required)
    --addon <addon-id>               Add-on ID or real ID
-a, --alias <alias>                  Short name for the application
    --app <app-id|app-name>          Application to manage by its ID (or name, if unambiguous)
    --kind <kind>                    Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
```

#### drain create datadog

**Description:** Create a Datadog drain

**Since:** 0.9.0

**Usage**
```
clever drain create datadog <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
```

#### drain create elasticsearch

**Description:** Create an Elasticsearch drain

**Since:** 0.9.0

**Usage**
```
clever drain create elasticsearch --index-prefix <index-prefix> <drain-url> [options]
```

**Arguments**
```
drain-url                            Drain URL, must end with '/_bulk'
```

**Options**
```
-i, --index-prefix <index-prefix>    Index prefix, indexes are created as `<index-prefix>-YYYY-MM-DD` (required)
    --addon <addon-id>               Add-on ID or real ID
-a, --alias <alias>                  Short name for the application
    --app <app-id|app-name>          Application to manage by its ID (or name, if unambiguous)
    --kind <kind>                    Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
-p, --password <password>            Basic auth password
-u, --username <username>            Basic auth username
```

#### drain create newrelic

**Description:** Create a New Relic drain

**Since:** 0.9.0

**Usage**
```
clever drain create newrelic --api-key <api-key> <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
-k, --api-key <api-key>        API key (required)
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
```

#### drain create ovh-tcp

**Description:** Create an OVH TCP drain

**Since:** 0.9.0

**Usage**
```
clever drain create ovh-tcp <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
-s, --sd-params <sd-params>    RFC5424 structured data parameters, e.g.: `token=\"REDACTED\"`
```

#### drain create raw-http

**Description:** Create a raw HTTP drain

**Since:** 0.9.0

**Usage**
```
clever drain create raw-http <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
-p, --password <password>      Basic auth password
-u, --username <username>      Basic auth username
```

#### drain create sekoia

**Description:** Create a Sekoia.io drain

**Since:** 5.3.0

**Usage**
```
clever drain create sekoia --intake-key <intake-key> <drain-url> [options]
```

**Arguments**
```
drain-url                                    Drain URL
```

**Options**
```
    --intake-key <intake-key>                Intake key (required)
    --addon <addon-id>                       Add-on ID or real ID
-a, --alias <alias>                          Short name for the application
    --app <app-id|app-name>                  Application to manage by its ID (or name, if unambiguous)
    --kind <kind>                            Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
    --tls-verification <tls-verification>    TLS verification mode, use `trustful` for a self-hosted intake behind a private CA (default, trustful)
```

#### drain create splunk

**Description:** Create a Splunk HEC drain

**Since:** 5.0.0

**Usage**
```
clever drain create splunk --hec-token <hec-token> <drain-url> [options]
```

**Arguments**
```
drain-url                                    Drain URL
```

**Options**
```
    --hec-token <hec-token>                  HTTP Event Collector token (required)
    --addon <addon-id>                       Add-on ID or real ID
-a, --alias <alias>                          Short name for the application
    --app <app-id|app-name>                  Application to manage by its ID (or name, if unambiguous)
    --index <index>                          Optional target index, the HEC token's own index is used if not set
    --kind <kind>                            Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
    --sourcetype <sourcetype>                Optional sourcetype, the HEC token's own sourcetype is used if not set
    --tls-verification <tls-verification>    TLS verification mode, use `trustful` to accept a self-signed certificate (default, trustful)
```

#### drain create syslog-tcp

**Description:** Create a Syslog TCP drain

**Since:** 0.9.0

**Usage**
```
clever drain create syslog-tcp <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
-s, --sd-params <sd-params>    RFC5424 structured data parameters, e.g.: `token=\"REDACTED\"`
```

#### drain create syslog-udp

**Description:** Create a Syslog UDP drain

**Since:** 0.9.0

**Usage**
```
clever drain create syslog-udp <drain-url> [options]
```

**Arguments**
```
drain-url                      Drain URL
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --kind <kind>              Kind of logs sent to the drain (LOG, ACCESSLOG) (default: LOG)
-s, --sd-params <sd-params>    RFC5424 structured data parameters, e.g.: `token=\"REDACTED\"`
```

### drain disable

**Description:** Disable a drain

**Since:** 0.9.0

**Usage**
```
clever drain disable <drain-id> [options]
```

**Arguments**
```
drain-id                       Drain ID
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### drain enable

**Description:** Enable a drain

**Since:** 0.9.0

**Usage**
```
clever drain enable <drain-id> [options]
```

**Arguments**
```
drain-id                       Drain ID
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### drain get

**Description:** Get drain info

**Since:** 0.9.0

**Usage**
```
clever drain get <drain-id> [options]
```

**Arguments**
```
drain-id                       Drain ID
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

### drain list

**Description:** List the drains of all applications and add-ons

**Since:** 5.3.0

**Usage**
```
clever drain list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --type <drain-type>                 Only list drains of this type (betterstack, datadog, elasticsearch, newrelic, ovh-tcp, raw-http, sekoia, splunk, syslog-tcp, syslog-udp)
```

### drain remove

**Description:** Remove a drain

**Since:** 0.9.0

**Usage**
```
clever drain remove <drain-id> [options]
```

**Arguments**
```
drain-id                       Drain ID
```

**Options**
```
    --addon <addon-id>         Add-on ID or real ID
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## emails

**Description:** Manage email addresses of the current user

**Since:** 3.13.0

**Usage**
```
clever emails [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### emails add

**Description:** Add a new secondary email address to the current user

**Since:** 3.13.0

**Usage**
```
clever emails add <email>
```

**Arguments**
```
email    Email address
```

### emails open

**Description:** Open the email addresses management page in the Console

**Since:** 3.13.0

**Usage**
```
clever emails open
```

### emails primary

**Description:** Set the primary email address of the current user

**Since:** 3.13.0

**Usage**
```
clever emails primary <email>
```

**Arguments**
```
email    Email address
```

### emails remove

**Description:** Remove a secondary email address from the current user

**Since:** 3.13.0

**Usage**
```
clever emails remove <email>
```

**Arguments**
```
email    Email address
```

### emails remove-all

**Description:** Remove all secondary email addresses from the current user

**Since:** 3.13.0

**Usage**
```
clever emails remove-all [options]
```

**Options**
```
-y, --yes    Skip confirmation
```

## env

**Description:** Manage environment variables of an application

**Since:** 0.2.0

**Usage**
```
clever env [options]
```

**Options**
```
    --add-export               Display sourceable env variables setting (deprecated, use `--format shell` instead)
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json, shell) (default: human)
```

### env import

**Description:** Load environment variables from STDIN
(WARNING: this deletes all current variables and replace them with the new list loaded from STDIN)

**Since:** 0.3.0

**Usage**
```
clever env import [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --json                     Import variables as JSON (an array of { "name": "THE_NAME", "value": "THE_VALUE" } objects)
```

### env import-vars

**Description:** Add or update environment variables named <variable-names> (comma-separated), taking their values from the current environment

**Since:** 2.0.0

**Usage**
```
clever env import-vars <variable-names> [options]
```

**Arguments**
```
variable-names                 Comma separated list of names of the environment variables
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### env rm

**Description:** Remove an environment variable from an application

**Since:** 0.3.0

**Usage**
```
clever env rm <variable-name> [options]
```

**Arguments**
```
variable-name                  Name of the environment variable
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### env set

**Description:** Add or update an environment variable named <variable-name> with the value <variable-value>

**Since:** 0.3.0

**Usage**
```
clever env set <variable-name> <variable-value> [options]
```

**Arguments**
```
variable-name                  Name of the environment variable
variable-value                 Value of the environment variable
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## es

**Description:** Manage Elasticsearch clusters

**Since:** 5.6.0

**Experimental:** run `clever features enable es` first, the command is unknown to the CLI until then

**Usage**
```
clever es
```

### es create

**Description:** Create an Elasticsearch cluster

**Since:** 5.6.0

**Experimental:** run `clever features enable es` first, the command is unknown to the CLI until then

**Usage**
```
clever es create --plan <plan> --es-version <es-version> <cluster-name> [options]
```

**Arguments**
```
cluster-name                            Elasticsearch cluster name
```

**Options**
```
    --es-version <es-version>           Elasticsearch version, full or partial (e.g.: 9, 9.4, 9.4.9) (required)
    --plan <plan>                       Plan of each node (e.g.: M) (required)
    --network-group <ng-id|ng-label>    Network Group to join by its ID or label (by default, a Network Group is created with the cluster)
    --nodes <nodes>                     Number of nodes (3 minimum) (default: 3)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-w, --watch                             Watch the deployment until the cluster is deployed
```

### es delete

**Description:** Delete an Elasticsearch cluster

**Since:** 5.6.0

**Experimental:** run `clever features enable es` first, the command is unknown to the CLI until then

**Usage**
```
clever es delete <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Elasticsearch cluster ID or name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-y, --yes                               Skip confirmation prompts
```

### es get

**Description:** Get information about an Elasticsearch cluster

**Since:** 5.6.0

**Experimental:** run `clever features enable es` first, the command is unknown to the CLI until then

**Usage**
```
clever es get <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Elasticsearch cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --with-credentials                  Include the password of the cluster user in the output (requires the Admin role)
```

### es list

**Description:** List Elasticsearch clusters

**Since:** 5.6.0

**Experimental:** run `clever features enable es` first, the command is unknown to the CLI until then

**Usage**
```
clever es list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## features

**Description:** Manage Clever Tools experimental features

**Since:** 3.11.0

**Usage**
```
clever features [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### features disable

**Description:** Disable experimental features

**Since:** 3.11.0

**Usage**
```
clever features disable <features>
```

**Arguments**
```
features    Comma-separated list of experimental features to manage
```

### features enable

**Description:** Enable experimental features

**Since:** 3.11.0

**Usage**
```
clever features enable <features>
```

**Arguments**
```
features    Comma-separated list of experimental features to manage
```

### features info

**Description:** Display info about an experimental feature

**Since:** 3.11.0

**Usage**
```
clever features info <feature>
```

**Arguments**
```
feature    Experimental feature to manage
```

### features list

**Description:** List available experimental features

**Since:** 3.11.0

**Usage**
```
clever features list [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

## help

**Description:** Display help about the Clever Cloud CLI

**Since:** 0.1.0

**Usage**
```
clever help [<command>] [options]
```

**Arguments**
```
command                  Command to get the help of, followed by its subcommands if any (e.g. env set) (optional)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

## instances

**Description:** List instances of an application

**Since:** 5.1.0

**Usage**
```
clever instances [options]
```

**Options**
```
    --after, --since <after>           List instances that existed after this date/time, in any state (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
-a, --alias <alias>                    Short name for the application
    --all                              List instances in any state, including deleted ones (default: only running instances)
    --app <app-id|app-name>            Application to manage by its ID (or name, if unambiguous)
    --before, --until <before>         List instances that existed before this date/time, in any state (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
    --deployment-id <deployment-id>    List instances created by this deployment, in any state
-F, --format <format>                  Output format (human, json) (default: human)
    --limit <limit>                    Maximum number of instances to list, keeping the most recent ones (1 to 1000) (default: 100)
```

## k8s

**Description:** Manage Kubernetes clusters

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s
```

### k8s activity

**Description:** Show recent events of a Kubernetes cluster: status changes, items and node lifecycle

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s activity <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
    --limit <limit>                     Number of events to fetch (default: 50)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### k8s create

**Description:** Create a Kubernetes cluster

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s create <cluster-name> [options]
```

**Arguments**
```
cluster-name                                     Kubernetes cluster name
```

**Options**
```
    --cluster-version <cluster-version>          Kubernetes version to deploy (e.g.: 1.36)
    --description <description>                  Free-form cluster description
    --flavor <flavor>                            Control plane flavor, of every component with DISTRIBUTED (default: the smallest one of the topology)
-F, --format <format>                            Output format (human, json) (default: human)
    --max-cpu <vcpus|none>                       Most vCPUs the worker nodes of the cluster may total, or "none" for no ceiling
    --max-ram <gb|none>                          Most RAM, in GB (10^9 bytes), the worker nodes of the cluster may total, or "none" for no ceiling
    --network-group <ng-id>                      Network Group to attach the cluster to (default: a new one)
    --node-autoprovisioning                      Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them
    --nodegroup <flavor:count>                   Initial node group (format: <flavor>:<count>, e.g.: XS:3)
-o, --org, --owner <org-id|org-name>             Organisation to target by its ID (or name, if unambiguous)
    --persistent-storage                         Enable persistent storage (Ceph CSI)
    --replication-factor <replication-factor>    Control plane replication factor, of every component with DISTRIBUTED (default: the lowest one of the topology)
    --tag <tag>                                  Tag to set, repeat --tag to set several tags
    --topology <topology>                        Control plane topology (default: ALL_IN_ONE)
-w, --watch                                      Watch the deployment until the cluster and its node groups are ready
-y, --yes                                        Skip confirmation prompts (deprecated, k8s create no longer asks for a confirmation)
    --zone <zone>                                Zone to create the cluster in, by name or ID (default: the zone of the organisation)
```

### k8s delete

**Description:** Delete a Kubernetes cluster

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s delete <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-y, --yes                               Skip confirmation prompts
```

### k8s get

**Description:** Get information about a Kubernetes cluster

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s get <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### k8s get-kubeconfig

**Description:** Print a kubeconfig of a Kubernetes cluster, with a new cluster-admin certificate to keep secret

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s get-kubeconfig <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
    --endpoint <endpoint>               Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster (public, network-group)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### k8s list

**Description:** List Kubernetes clusters

**Since:** 4.3.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Only list the resources with this tag, repeat --tag to require several tags
```

### k8s nodegroups

**Description:** Manage Kubernetes node groups

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups
```

#### k8s nodegroups create

**Description:** Create a node group on a Kubernetes cluster

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups create <cluster-id|cluster-name> <nodegroup-name> <flavor:count> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
nodegroup-name                          Node group name (lowercase RFC 1123 subdomain)
flavor:count                            Node group flavor and target node count (format: <flavor>:<count>, e.g.: XS:3)
```

**Options**
```
    --description <description>         Free-form node group description
-F, --format <format>                   Output format (human, json) (default: human)
    --label <key=value>                 Kubernetes label of the nodes (format: <key>=<value>), repeat --label to set several labels
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Arbitrary tag attached to the node group
    --taint <key=value:effect>          Kubernetes taint of the nodes (format: <key>[=<value>]:<effect>, the effect being NoSchedule, PreferNoSchedule or NoExecute), repeat --taint to set several taints
```

#### k8s nodegroups delete

**Description:** Delete a node group from a Kubernetes cluster

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups delete <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
nodegroup-id|nodegroup-name             Kubernetes node group ID or name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-y, --yes                               Skip confirmation prompts
```

#### k8s nodegroups get

**Description:** Get information about a Kubernetes node group

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups get <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
nodegroup-id|nodegroup-name             Kubernetes node group ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### k8s nodegroups list

**Description:** List the node groups of a Kubernetes cluster

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups list <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### k8s nodegroups nodes

**Description:** List the nodes of a Kubernetes node group, newest first

**Since:** 5.8.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups nodes <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
nodegroup-id|nodegroup-name             Kubernetes node group ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --status <status>                   Only list the nodes with this status (DEPLOYING, DEPLOYED, READY, DRAINING, FAILED, DELETED), repeat --status to list several (default: every status but DELETED)
```

#### k8s nodegroups update

**Description:** Update a node group on a Kubernetes cluster

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s nodegroups update <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
nodegroup-id|nodegroup-name             Kubernetes node group ID or name
```

**Options**
```
    --count <count>                     Target node count
    --description <description>         Free-form node group description
    --drain-policy <drain-policy>       What to do with a node whose pods will not leave, with a lower --count or alone to retry a node group whose nodes would not drain: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)
    --name <name>                       Rename the node group
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Arbitrary tag attached to the node group
```

### k8s quota

**Description:** Get the Kubernetes quota of an organisation, its usage by control planes and node groups, and what remains

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s quota [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### k8s reconcile

**Description:** Reinstall the components Clever Cloud manages in a Kubernetes cluster (network, DNS, storage, monitoring…) and remove those of disabled features, reverting the changes made to them; nodes and workloads are not touched

**Since:** 5.8.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s reconcile <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-w, --watch                             Wait until the cluster is ACTIVE again
```

### k8s redeploy

**Description:** Redeploy a Kubernetes cluster: replace every machine, the control plane then the worker nodes, without changing its version or shape

**Since:** 5.8.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s redeploy <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
    --drain-policy <drain-policy>       What to do with a node whose pods will not leave: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-w, --watch                             Wait until the cluster is ACTIVE again
-y, --yes                               Skip confirmation prompts
```

### k8s resume

**Description:** Resume a failed Kubernetes cluster: retry the operation that failed

**Since:** 5.8.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s resume <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
    --drain-policy <drain-policy>       For a failed redeployment or upgrade, what to do with a node whose pods will not leave: strict keeps it and fails (default, whatever the failed operation used), force deletes it after a shorter deadline (strict, force)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-w, --watch                             Wait until the cluster is ACTIVE again
```

### k8s update

**Description:** Update the metadata, features, control plane or ceilings of a Kubernetes cluster

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s update <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                          Kubernetes cluster ID or name
```

**Options**
```
    --description <description>                  Free-form cluster description, an empty one clears it
    --disable-node-autoprovisioning              Disable node auto-provisioning, which uninstalls Karpenter and deletes every NodePool, NodeOverlay and CleverNodeClass of the cluster
    --disable-persistent-storage                 Disable persistent storage, once the cluster holds no volume nor snapshot
    --enable-node-autoprovisioning               Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them
    --enable-persistent-storage                  Enable persistent storage (Ceph CSI)
    --flavor <flavor>                            Change the flavor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)
    --max-cpu <vcpus|none>                       Most vCPUs the worker nodes of the cluster may total, or "none" for no ceiling
    --max-ram <gb|none>                          Most RAM, in GB (10^9 bytes), the worker nodes of the cluster may total, or "none" for no ceiling
    --name <name>                                Rename the cluster
-o, --org, --owner <org-id|org-name>             Organisation to target by its ID (or name, if unambiguous)
    --replication-factor <replication-factor>    Change the replication factor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)
    --topology <topology>                        Move the control plane to another topology (ALL_IN_ONE, DEDICATED_COMPUTE)
-y, --yes                                        Skip confirmation prompts
```

### k8s version

**Description:** Check the version of a Kubernetes cluster, and offer to upgrade it

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s version <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --workers                           Also report the Kubernetes version the worker nodes run
```

#### k8s version check

**Description:** Check the version of a Kubernetes cluster, and offer to upgrade it

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s version check <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --workers                           Also report the Kubernetes version the worker nodes run
```

#### k8s version update

**Description:** Update a Kubernetes cluster to a target version

**Since:** 4.9.0

**Experimental:** run `clever features enable k8s` first, the command is unknown to the CLI until then

**Usage**
```
clever k8s version update <cluster-id|cluster-name> [options]
```

**Arguments**
```
cluster-id|cluster-name                 Kubernetes cluster ID or name
```

**Options**
```
    --drain-policy <drain-policy>       What to do with a node whose pods will not leave: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --scope <scope>                     Part of the cluster to upgrade: all for the control plane then the workers (default), control-plane for the control plane only, workers for the workers only, to the version of the control plane (all, control-plane, workers)
    --target <version>                  Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)
```

## keycloak

**Description:** Manage Clever Cloud Keycloak services

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### keycloak disable-ng

**Description:** Unlink Keycloak from its Network Group

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak disable-ng <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### keycloak enable-ng

**Description:** Link Keycloak to a Network Group, used for multi-instances secure communication

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak enable-ng <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### keycloak get

**Description:** Get information about a deployed Keycloak

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak get <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### keycloak open

**Description:** Open the Keycloak dashboard in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak open <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### keycloak open logs

**Description:** Open the Keycloak application logs in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak open logs <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### keycloak open webui

**Description:** Open the Keycloak admin console in your browser

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak open webui <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### keycloak rebuild

**Description:** Rebuild Keycloak

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak rebuild <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### keycloak restart

**Description:** Restart Keycloak

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak restart <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### keycloak version

**Description:** Check Keycloak deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak version <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### keycloak version check

**Description:** Check Keycloak deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak version check <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### keycloak version update

**Description:** Update Keycloak deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever keycloak version update <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name       Add-on ID (or name, if unambiguous)
```

**Options**
```
    --target <version>    Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)
```

## kv

**Description:** Send a raw command to a Materia KV or Redis® add-on

**Since:** 3.11.0

**Usage**
```
clever kv <kv-id|addon-id|addon-name> <command> [options]
```

**Arguments**
```
kv-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia KV or Redis® add-on
command                                 The raw command to send, followed by its own arguments
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## link

**Description:** Link this repo to an existing application

**Since:** 0.2.0

**Usage**
```
clever link <app-id|app-name> [options]
```

**Arguments**
```
app-id|app-name                         Application ID (or name, if unambiguous)
```

**Options**
```
-a, --alias <alias>                     Short name for the application
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## login

**Description:** Login to Clever Cloud

**Since:** 0.2.0

**Usage**
```
clever login [options]
```

**Options**
```
-a, --alias <alias>                     Profile alias (default: default)
    --api-host <url>                    API host URL override
    --auth-bridge-host <url>            Auth bridge URL override
    --console-url <url>                 Console URL override
    --oauth-consumer-key <key>          OAuth consumer key override
    --oauth-consumer-secret <secret>    OAuth consumer secret override
    --secret <secret>                   Provide an existing secret
    --ssh-gateway <address>             SSH gateway override
    --token <token>                     Provide an existing token
```

## logout

**Description:** Logout from Clever Cloud

**Since:** 1.0.0

**Usage**
```
clever logout [options]
```

**Options**
```
-a, --alias <alias>    Alias of the profile to log out
```

## logs

**Description:** Fetch application logs, continuously

**Since:** 0.2.0

**Usage**
```
clever logs [options]
```

**Options**
```
    --addon <addon-id>                 Add-on ID or real ID
    --after, --since <after>           Fetch logs after this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
-a, --alias <alias>                    Short name for the application
    --app <app-id|app-name>            Application to manage by its ID (or name, if unambiguous)
    --before, --until <before>         Fetch logs before this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)
    --deployment-id <deployment-id>    Fetch logs for a given deployment
-F, --format <format>                  Output format (human, json, json-stream) (default: human)
    --search <search>                  Fetch logs matching this pattern
    --strip-ansi                       Remove the ANSI codes contained in log messages
```

## make-default

**Description:** Make a linked application the default one

**Since:** 0.5.0

**Usage**
```
clever make-default <app-alias>
```

**Arguments**
```
app-alias    Application alias
```

## matomo

**Description:** Manage Clever Cloud Matomo services

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### matomo get

**Description:** Get information about a deployed Matomo

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo get <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### matomo open

**Description:** Open the Matomo dashboard in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo open <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### matomo open logs

**Description:** Open the Matomo application logs in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo open logs <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### matomo open webui

**Description:** Open the Matomo admin console in your browser

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo open webui <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### matomo rebuild

**Description:** Rebuild Matomo

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo rebuild <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### matomo restart

**Description:** Restart Matomo

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever matomo restart <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

## members

**Description:** Manage the members of an organisation

**Since:** 5.5.0

**Usage**
```
clever members
```

### members invite

**Description:** Invite someone to an organisation

**Since:** 5.5.0

**Usage**
```
clever members invite --role <role> <org-id|org-name> <email> [options]
```

**Arguments**
```
org-id|org-name      Organisation ID (or exact name, if unambiguous)
email                Email address of the person to invite
```

**Options**
```
    --role <role>    Role of the new member (admin, manager, developer, accounting) (required)
```

### members list

**Description:** List the members of an organisation

**Since:** 5.5.0

**Usage**
```
clever members list <org-id|org-name> [options]
```

**Arguments**
```
org-id|org-name          Organisation ID (or exact name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
    --role <role>        Only list the members with this role (admin, manager, developer, accounting)
    --tag <tag>          Only list the members with this tag, repeat --tag to require several tags (experimental, enable with `clever features enable tags`)
    --without-2fa        Only list the members without 2FA
```

### members remove

**Description:** Remove a member from an organisation

**Since:** 5.5.0

**Usage**
```
clever members remove <org-id|org-name> <member-id|email> [options]
```

**Arguments**
```
org-id|org-name    Organisation ID (or exact name, if unambiguous)
member-id|email    Member ID (user_...) or email address
```

**Options**
```
-y, --yes          Skip confirmation prompts
```

### members tags

**Description:** Manage the tags of the members of an organisation

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever members tags
```

#### members tags add

**Description:** Add a tag to a member of an organisation, who then only sees the resources sharing one of its tags

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever members tags add <org-id|org-name> <member-id|email> <tag>
```

**Arguments**
```
org-id|org-name    Organisation ID (or exact name, if unambiguous)
member-id|email    Member ID (user_...) or email address
tag                Tag
```

#### members tags list

**Description:** List the tags of a member of an organisation

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever members tags list <org-id|org-name> <member-id|email> [options]
```

**Arguments**
```
org-id|org-name          Organisation ID (or exact name, if unambiguous)
member-id|email          Member ID (user_...) or email address
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### members tags remove

**Description:** Remove a tag from a member of an organisation, who sees the whole organisation once without tags

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever members tags remove <org-id|org-name> <member-id|email> <tag>
```

**Arguments**
```
org-id|org-name    Organisation ID (or exact name, if unambiguous)
member-id|email    Member ID (user_...) or email address
tag                Tag
```

#### members tags remove-all

**Description:** Remove all the tags of a member of an organisation, who then sees the whole organisation

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever members tags remove-all <org-id|org-name> <member-id|email> [options]
```

**Arguments**
```
org-id|org-name    Organisation ID (or exact name, if unambiguous)
member-id|email    Member ID (user_...) or email address
```

**Options**
```
-y, --yes          Skip confirmation prompts
```

### members update

**Description:** Update the role of a member of an organisation

**Since:** 5.5.0

**Usage**
```
clever members update --role <role> <org-id|org-name> <member-id|email> [options]
```

**Arguments**
```
org-id|org-name      Organisation ID (or exact name, if unambiguous)
member-id|email      Member ID (user_...) or email address
```

**Options**
```
    --role <role>    New role of the member (admin, manager, developer, accounting) (required)
```

## metabase

**Description:** Manage Clever Cloud Metabase services

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### metabase get

**Description:** Get information about a deployed Metabase

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase get <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### metabase open

**Description:** Open the Metabase dashboard in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase open <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### metabase open logs

**Description:** Open the Metabase application logs in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase open logs <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### metabase open webui

**Description:** Open the Metabase admin console in your browser

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase open webui <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### metabase rebuild

**Description:** Rebuild Metabase

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase rebuild <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### metabase restart

**Description:** Restart Metabase

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase restart <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### metabase version

**Description:** Manage Metabase deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase version <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### metabase version check

**Description:** Check Metabase deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase version check <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### metabase version update

**Description:** Update Metabase deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever metabase version update <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name       Add-on ID (or name, if unambiguous)
```

**Options**
```
    --target <version>    Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)
```

## ng

**Description:** List Network Groups

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Only list the resources with this tag, repeat --tag to require several tags
```

### ng create

**Description:** Create a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng create <ng-label> [options]
```

**Arguments**
```
ng-label                                Network Group label
```

**Options**
```
    --description <description>         Network Group description
    --link <members-ids>                Comma separated list of members IDs to link to a Network Group (app_xxx, external_xxx, mysql_xxx, postgresql_xxx, redis_xxx, etc.)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Tag to set, repeat --tag to set several tags
```

#### ng create external

**Description:** Create an external peer in a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng create external <external-peer-label> <ng-id|ng-label> <public-key> [options]
```

**Arguments**
```
external-peer-label                     External peer label
ng-id|ng-label                          Network Group ID or label
public-key                              WireGuard public key of the external peer to link to a Network Group
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ng delete

**Description:** Delete a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng delete <ng-id|ng-label> [options]
```

**Arguments**
```
ng-id|ng-label                          Network Group ID or label
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### ng delete external

**Description:** Delete an external peer from a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng delete external <peer-id|peer-label> <ng-id|ng-label> [options]
```

**Arguments**
```
peer-id|peer-label                      External peer ID or label
ng-id|ng-label                          Network Group ID or label
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ng get

**Description:** Get details about a Network Group, a member or a peer

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng get <id|label> [options]
```

**Arguments**
```
id|label                                ID or Label of a Network Group, a member or an (external) peer
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --type <resource-type>              Type of resource to look for (NetworkGroup, Member, CleverPeer, ExternalPeer)
```

### ng get-config

**Description:** Get the WireGuard configuration of a peer in a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng get-config <peer-id|peer-label> <ng-id|ng-label> [options]
```

**Arguments**
```
peer-id|peer-label                      External peer ID or label
ng-id|ng-label                          Network Group ID or label
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ng link

**Description:** Link a resource by its ID (app_xxx, external_xxx, mysql_xxx, postgresql_xxx, redis_xxx, etc.) to a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng link <id> <ng-id|ng-label> [options]
```

**Arguments**
```
id                                      ID of a resource to (un)link to a Network Group
ng-id|ng-label                          Network Group ID or label
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ng search

**Description:** Search Network Groups, members or peers and get their details

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng search <id|label> [options]
```

**Arguments**
```
id|label                                ID or Label of a Network Group, a member or an (external) peer
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --type <resource-type>              Type of resource to look for (NetworkGroup, Member, CleverPeer, ExternalPeer)
```

### ng unlink

**Description:** Unlink a resource by its ID (app_xxx, external_xxx, mysql_xxx, postgresql_xxx, redis_xxx, etc.) from a Network Group

**Since:** 3.12.0

**Experimental:** run `clever features enable ng` first, the command is unknown to the CLI until then

**Usage**
```
clever ng unlink <id> <ng-id|ng-label> [options]
```

**Arguments**
```
id                                      ID of a resource to (un)link to a Network Group
ng-id|ng-label                          Network Group ID or label
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## notify-email

**Description:** Manage email notifications

**Since:** 0.6.1

**Usage**
```
clever notify-email [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
    --list-all                          List all notifications for your user or for an organisation with the '--org' option
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### notify-email add

**Description:** Add a new email notification

**Since:** 0.6.1

**Usage**
```
clever notify-email add --notify <email-address|user-id|organisation> <name> [options]
```

**Arguments**
```
name                                                 Notification name
```

**Options**
```
    --notify <email-address|user-id|organisation>    Notify a user, a specific email address or the whole organisation (multiple values allowed, comma separated) (required)
    --event <event-type>                             Restrict notifications to specific event types
-o, --org, --owner <org-id|org-name>                 Organisation to target by its ID (or name, if unambiguous)
    --service <service-id>                           Restrict notifications to specific applications and add-ons (requires --org)
```

### notify-email remove

**Description:** Remove an existing email notification

**Since:** 0.6.1

**Usage**
```
clever notify-email remove <notification-id> [options]
```

**Arguments**
```
notification-id                         Notification ID
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## oauth-consumers

**Description:** Manage OAuth consumers used with a Clever Cloud login

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers
```

### oauth-consumers create

**Description:** Create an OAuth consumer

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers create <name> [options]
```

**Arguments**
```
name                                    Consumer name
```

**Options**
```
    --base-url <url>                    OAuth callback base URL
-d, --description <description>         Consumer description
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --picture <url>                     Application logo URL
    --rights <rights>                   Comma-separated list of rights (access-organisations, access-organisations-bills, access-organisations-consumption-statistics, access-organisations-credit-count, access-personal-information, manage-organisations, manage-organisations-applications, manage-organisations-members, manage-organisations-services, manage-personal-information, manage-ssh-keys, all)
    --url <url>                         Application home URL
```

### oauth-consumers delete

**Description:** Delete an OAuth consumer

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers delete <consumer-key|consumer-name> [options]
```

**Arguments**
```
consumer-key|consumer-name    OAuth consumer key (or name, if unambiguous)
```

**Options**
```
-y, --yes                     Skip confirmation prompts
```

### oauth-consumers get

**Description:** Get details of an OAuth consumer

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers get <consumer-key|consumer-name> [options]
```

**Arguments**
```
consumer-key|consumer-name    OAuth consumer key (or name, if unambiguous)
```

**Options**
```
-F, --format <format>         Output format (human, json) (default: human)
    --with-secret             Include the consumer secret in the output
```

### oauth-consumers list

**Description:** List OAuth consumers

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers list [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### oauth-consumers open

**Description:** Open an OAuth consumer in the Clever Cloud Console

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers open <consumer-key|consumer-name>
```

**Arguments**
```
consumer-key|consumer-name    OAuth consumer key (or name, if unambiguous)
```

### oauth-consumers update

**Description:** Update an OAuth consumer

**Since:** 4.8.0

**Usage**
```
clever oauth-consumers update <consumer-key|consumer-name> [options]
```

**Arguments**
```
consumer-key|consumer-name         OAuth consumer key (or name, if unambiguous)
```

**Options**
```
    --base-url <url>               OAuth callback base URL
-d, --description <description>    Consumer description
-F, --format <format>              Output format (human, json) (default: human)
-n, --name <name>                  Consumer name
    --picture <url>                Application logo URL
    --rights <rights>              Comma-separated list of rights (access-organisations, access-organisations-bills, access-organisations-consumption-statistics, access-organisations-credit-count, access-personal-information, manage-organisations, manage-organisations-applications, manage-organisations-members, manage-organisations-services, manage-personal-information, manage-ssh-keys, all)
    --url <url>                    Application home URL
```

## open

**Description:** Open an application in the Console

**Since:** 0.5.0

**Usage**
```
clever open [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## orgs

**Description:** Manage organisations

**Since:** 5.5.0

**Usage**
```
clever orgs
```

### orgs get

**Description:** Get the details of an organisation

**Since:** 5.5.0

**Usage**
```
clever orgs get <org-id|org-name> [options]
```

**Arguments**
```
org-id|org-name          Organisation ID (or exact name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### orgs list

**Description:** List your organisations

**Since:** 5.5.0

**Usage**
```
clever orgs list [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### orgs update

**Description:** Update the details of an organisation

**Since:** 5.5.0

**Usage**
```
clever orgs update <org-id|org-name> [options]
```

**Arguments**
```
org-id|org-name                        Organisation ID (or exact name, if unambiguous)
```

**Options**
```
    --address <address>                Billing address
    --billing-email <billing-email>    Email receiving the invoices
    --billing-name <billing-name>      Billing contact name
    --city <city>                      Billing city
    --company <company>                Company name
    --country <country-code>           Billing country, as a two-letter ISO code (e.g.: FR)
    --description <description>        Organisation description
    --name <name>                      Organisation name
    --vat-number <vat-number>          VAT number, requires a company
    --zipcode <zipcode>                Billing zipcode
```

## otoroshi

**Description:** Manage Clever Cloud Otoroshi services

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### otoroshi disable-ng

**Description:** Unlink Otoroshi from its Network Group

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi disable-ng <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi enable-ng

**Description:** Link Otoroshi to a Network Group

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi enable-ng <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi get

**Description:** Get information about a deployed Otoroshi

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi get <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### otoroshi get-config

**Description:** Get configuration of a deployed Otoroshi in otoroshictl format

**Since:** 4.4.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi get-config <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi open

**Description:** Open the Otoroshi dashboard in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi open <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### otoroshi open logs

**Description:** Open the Otoroshi application logs in Clever Cloud Console

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi open logs <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### otoroshi open swaggerui

**Description:** Open the Otoroshi Swagger UI in your browser

**Since:** 4.9.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi open swaggerui <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

#### otoroshi open webui

**Description:** Open the Otoroshi admin console in your browser

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi open webui <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi rebuild

**Description:** Rebuild Otoroshi

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi rebuild <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi restart

**Description:** Restart Otoroshi

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi restart <addon-id|addon-name>
```

**Arguments**
```
addon-id|addon-name    Add-on ID (or name, if unambiguous)
```

### otoroshi version

**Description:** Manage Otoroshi deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi version <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### otoroshi version check

**Description:** Check Otoroshi deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi version check <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name      Add-on ID (or name, if unambiguous)
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

#### otoroshi version update

**Description:** Update Otoroshi deployed version

**Since:** 3.13.0

**Experimental:** run `clever features enable operators` first, the command is unknown to the CLI until then

**Usage**
```
clever otoroshi version update <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name       Add-on ID (or name, if unambiguous)
```

**Options**
```
    --target <version>    Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)
```

## profile

**Description:** Display the profile of the current user

**Since:** 0.10.1

**Usage**
```
clever profile [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### profile list

**Description:** List all configured profiles

**Since:** 4.6.0

**Usage**
```
clever profile list [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### profile open

**Description:** Open your profile in the Console

**Since:** 3.11.0

**Usage**
```
clever profile open
```

### profile switch

**Description:** Switch to a different profile

**Since:** 4.6.0

**Usage**
```
clever profile switch [options]
```

**Options**
```
-a, --alias <alias>    Alias of the profile to switch to
```

## published-config

**Description:** Manage the configuration made available to other applications by this application

**Since:** 0.5.0

**Usage**
```
clever published-config [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json, shell) (default: human)
```

### published-config import

**Description:** Load published configuration from STDIN
(WARNING: this deletes all current variables and replace them with the new list loaded from STDIN)

**Since:** 0.5.0

**Usage**
```
clever published-config import [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --json                     Import variables as JSON (an array of { "name": "THE_NAME", "value": "THE_VALUE" } objects)
```

### published-config rm

**Description:** Remove a published configuration variable from an application

**Since:** 0.5.0

**Usage**
```
clever published-config rm <variable-name> [options]
```

**Arguments**
```
variable-name                  Name of the environment variable
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### published-config set

**Description:** Add or update a published configuration item named <variable-name> with the value <variable-value>

**Since:** 0.5.0

**Usage**
```
clever published-config set <variable-name> <variable-value> [options]
```

**Arguments**
```
variable-name                  Name of the environment variable
variable-value                 Value of the environment variable
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## rebuild

**Description:** Restart an application without using cache

**Since:** 5.5.0

**Usage**
```
clever rebuild [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --commit <commit-id>       Restart the application with a specific commit ID
-e, --exit-on <step>           Step at which the logs streaming is ended (deploy-start, deploy-end, never) (default: deploy-end)
    --follow                   Continue to follow logs after deployment has ended (deprecated, use `--exit-on never` instead)
-q, --quiet                    Don't show logs during deployment
```

## restart

**Description:** Start or restart an application

**Since:** 0.4.0

**Usage**
```
clever restart [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
    --commit <commit-id>       Restart the application with a specific commit ID
-e, --exit-on <step>           Step at which the logs streaming is ended (deploy-start, deploy-end, never) (default: deploy-end)
    --follow                   Continue to follow logs after deployment has ended (deprecated, use `--exit-on never` instead)
-q, --quiet                    Don't show logs during deployment
    --without-cache            Restart the application without using cache
```

## scale

**Description:** Change scalability of an application

**Since:** 0.4.0

**Usage**
```
clever scale [options]
```

**Options**
```
-a, --alias <alias>             Short name for the application
    --app <app-id|app-name>     Application to manage by its ID (or name, if unambiguous)
    --build-flavor <flavor>     The size of the build instance, or 'disabled' if you want to disable dedicated build instances
    --flavor <flavor>           The instance size of your application
    --instances <instances>     The number of parallel instances
    --max-flavor <flavor>       The maximum instance size of your application
    --max-instances <number>    The maximum number of parallel instances
    --min-flavor <flavor>       The minimum scale size of your application
    --min-instances <number>    The minimum number of parallel instances
```

## service

**Description:** Manage service dependencies

**Since:** 0.5.0

**Usage**
```
clever service [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
    --only-addons              Only show add-on dependencies
    --only-apps                Only show app dependencies
    --show-all                 Show all available add-ons and applications
```

### service link-addon

**Description:** Link an existing add-on to this application

**Since:** 0.5.0

**Usage**
```
clever service link-addon <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name            Add-on ID (or name, if unambiguous)
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### service link-app

**Description:** Add an existing app as a dependency

**Since:** 0.5.0

**Usage**
```
clever service link-app <app-id|app-name> [options]
```

**Arguments**
```
app-id|app-name                Application ID (or name, if unambiguous)
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### service unlink-addon

**Description:** Unlink an add-on from this application

**Since:** 0.5.0

**Usage**
```
clever service unlink-addon <addon-id|addon-name> [options]
```

**Arguments**
```
addon-id|addon-name            Add-on ID (or name, if unambiguous)
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### service unlink-app

**Description:** Remove an app from the dependencies

**Since:** 0.5.0

**Usage**
```
clever service unlink-app <app-id|app-name> [options]
```

**Arguments**
```
app-id|app-name                Application ID (or name, if unambiguous)
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## service-tokens

**Description:** Manage organisation service tokens for machine-to-machine authentication

**Since:** 4.8.0

**Usage**
```
clever service-tokens
```

### service-tokens create

**Description:** Create a service token for an organisation

**Since:** 4.8.0

**Usage**
```
clever service-tokens create <token-name> [options]
```

**Arguments**
```
token-name                              Service token name
```

**Options**
```
-d, --description <description>         Service token description
-e, --expiration <expiration>           Duration until token expiration (e.g.: 1h, 4d, 2w, 6M, 1y) (default: 90d)
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --resources <id1,id2,...>           Scope token to specific resources by app ID, add-on ID, or real ID (comma-separated)
-r, --role <role>                       Role assigned to the service token (Admin, Manager, Developer, Accounting) (Admin, Manager, Developer, Accounting)
```

### service-tokens get

**Description:** Get details about a service token

**Since:** 4.8.0

**Usage**
```
clever service-tokens get <token-id|token-name> [options]
```

**Arguments**
```
token-id|token-name                     Service token ID or name
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### service-tokens list

**Description:** List service tokens for an organisation

**Since:** 4.8.0

**Usage**
```
clever service-tokens list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### service-tokens revoke

**Description:** Revoke a service token

**Since:** 4.8.0

**Usage**
```
clever service-tokens revoke <token-id|token-name> [options]
```

**Arguments**
```
token-id|token-name                     Service token ID or name
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## ssh

**Description:** Connect to running instances through SSH

**Since:** 0.7.0

**Usage**
```
clever ssh [options]
```

**Options**
```
-a, --alias <alias>                        Short name for the application
    --app <app-id|app-name>                Application to manage by its ID (or name, if unambiguous)
    --app-home                             Run the command from `$APP_HOME` (requires `--command`)
-c, --command <command>                    Execute a command on the remote instance and exit
-i, --identity-file <identity-file>        SSH identity file
    --instance <instance-id|number|any>    Instance to connect to, by ID or number, or `any` (skips interactive selection). Build VMs are only picked by ID, or by `any` when no other instance is running
```

## ssh-keys

**Description:** Manage SSH keys of the current user

**Since:** 3.13.0

**Usage**
```
clever ssh-keys [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### ssh-keys add

**Description:** Add a new SSH key to the current user

**Since:** 3.13.0

**Usage**
```
clever ssh-keys add <ssh-key-name> <ssh-key-path>
```

**Arguments**
```
ssh-key-name    SSH key name
ssh-key-path    SSH public key path (.pub)
```

### ssh-keys open

**Description:** Open the SSH keys management page in the Console

**Since:** 3.13.0

**Usage**
```
clever ssh-keys open
```

### ssh-keys remove

**Description:** Remove a SSH key from the current user

**Since:** 3.13.0

**Usage**
```
clever ssh-keys remove <ssh-key-name>
```

**Arguments**
```
ssh-key-name    SSH key name
```

### ssh-keys remove-all

**Description:** Remove all SSH keys from the current user

**Since:** 3.13.0

**Usage**
```
clever ssh-keys remove-all [options]
```

**Options**
```
-y, --yes    Skip confirmation and remove all SSH keys directly
```

## status

**Description:** See the status of an application

**Since:** 0.2.0

**Usage**
```
clever status [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

## stop

**Description:** Stop a running application

**Since:** 0.2.0

**Usage**
```
clever stop [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## tags

**Description:** Manage the tags of applications, add-ons, Kubernetes clusters and Network Groups

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever tags
```

### tags add

**Description:** Add a tag to a resource (and to the FS bucket add-on of an SFTP application)

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever tags add <resource-id> <tag>
```

**Arguments**
```
resource-id    Resource ID: application (app_xxx), add-on (addon_xxx or real ID), Kubernetes cluster or Network Group
tag            Tag
```

### tags list

**Description:** List the tags of a resource

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever tags list <resource-id> [options]
```

**Arguments**
```
resource-id              Resource ID: application (app_xxx), add-on (addon_xxx or real ID), Kubernetes cluster or Network Group
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### tags remove

**Description:** Remove a tag from a resource (and from the FS bucket add-on of an SFTP application)

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever tags remove <resource-id> <tag>
```

**Arguments**
```
resource-id    Resource ID: application (app_xxx), add-on (addon_xxx or real ID), Kubernetes cluster or Network Group
tag            Tag
```

### tags remove-all

**Description:** Remove all the tags of a resource (and of the FS bucket add-on of an SFTP application)

**Since:** 5.6.0

**Experimental:** run `clever features enable tags` first, the command is unknown to the CLI until then

**Usage**
```
clever tags remove-all <resource-id> [options]
```

**Arguments**
```
resource-id    Resource ID: application (app_xxx), add-on (addon_xxx or real ID), Kubernetes cluster or Network Group
```

**Options**
```
-y, --yes      Skip confirmation prompts
```

## tcp-redirs

**Description:** Control the TCP redirections from reverse proxies to your application

**Since:** 2.3.0

**Usage**
```
clever tcp-redirs [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

### tcp-redirs add

**Description:** Add a new TCP redirection to the application

**Since:** 2.3.0

**Usage**
```
clever tcp-redirs add --namespace <namespace> [options]
```

**Options**
```
    --namespace <namespace>    Namespace in which the TCP redirection should be (required)
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

### tcp-redirs list-namespaces

**Description:** List the namespaces in which you can create new TCP redirections

**Since:** 2.3.0

**Usage**
```
clever tcp-redirs list-namespaces [options]
```

**Options**
```
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
-F, --format <format>          Output format (human, json) (default: human)
```

### tcp-redirs remove

**Description:** Remove a TCP redirection from the application

**Since:** 2.3.0

**Usage**
```
clever tcp-redirs remove --namespace <namespace> <port> [options]
```

**Arguments**
```
port                           port identifying the TCP redirection
```

**Options**
```
    --namespace <namespace>    Namespace in which the TCP redirection should be (required)
-a, --alias <alias>            Short name for the application
    --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
```

## terraform

**Description:** Terraform commands

**Since:** 5.3.0

**Experimental:** run `clever features enable terraform` first, the command is unknown to the CLI until then

**Usage**
```
clever terraform
```

### terraform generate

**Description:** Generate terraform import file

**Since:** 5.3.0

**Experimental:** run `clever features enable terraform` first, the command is unknown to the CLI until then

**Usage**
```
clever terraform generate [options]
```

**Options**
```
    --app <app-id|app-name>             Application to manage by its ID (or name, if unambiguous)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-t, --tag <tag>                         Filter resources by tag
```

## tokens

**Description:** Manage API tokens to query Clever Cloud API from https://api-bridge.clever-cloud.com

**Since:** 3.12.0

**Usage**
```
clever tokens [options]
```

**Options**
```
-F, --format <format>    Output format (human, json) (default: human)
```

### tokens create

**Description:** Create an API token

**Since:** 3.12.0

**Usage**
```
clever tokens create <api-token-name> [options]
```

**Arguments**
```
api-token-name                   API token name
```

**Options**
```
-e, --expiration <expiration>    Duration until API token expiration (e.g.: 1h, 4d, 2w, 6M) (default: 1y)
-F, --format <format>            Output format (human, json) (default: human)
```

### tokens revoke

**Description:** Revoke an API token

**Since:** 3.12.0

**Usage**
```
clever tokens revoke <api-token-id>
```

**Arguments**
```
api-token-id    API token ID
```

## ts

**Description:** Manage Materia TS add-ons: their quotas, tokens and statistics

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts
```

### ts get

**Description:** Get information about a Materia TS add-on: its endpoint, Warp 10 version, quotas and token renewal

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts get <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ts list

**Description:** List the Materia TS add-ons

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts list [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ts quota

**Description:** Show the quotas of a Materia TS add-on, how much of them it uses and the limits it accepts

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts quota <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### ts quota set

**Description:** Change the quotas of a Materia TS add-on

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts quota set <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
    --max-active-series <count>         Distinct series the add-on can write to in a calendar month (UTC)
    --max-points-per-day <count>        Data points the add-on can write per day, enforced as a sustained rate
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ts stats

**Description:** Show the statistics of a Materia TS add-on, step by step: series, bytes stored, bytes read, points written

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts stats <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
    --after, --since <after>            Start of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), three days before its end by default
    --before, --until <before>          End of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), the end of the last complete step by default
-F, --format <format>                   Output format (human, json) (default: human)
    --interval <interval>               Step (ISO 8601 duration, duration, e.g.: 1h), at least ten minutes and a multiple of ten minutes, one hour by default
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### ts tokens

**Description:** List the tokens of a Materia TS add-on, their values only with --format json

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts tokens <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
    --include-expired                   List the expired tokens too
    --include-revoked                   List the revoked tokens too
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### ts tokens create

**Description:** Create a token on a Materia TS add-on, and print its value

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts tokens create --kind <kind> <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
    --kind <kind>                       Whether the token reads or writes the series of the add-on (read, write) (required)
    --description <description>         What the token is for, 1 to 256 characters, which cannot be changed later
-e, --expiration <expiration>           Date or duration until the token expires (e.g.: 1h, 4d, 2w, 6M), one month when omitted
-F, --format <format>                   Output format (human, json) (default: human)
    --label <name=value>                Label filter, as name=value, fixed for the token life: a read token only reads the series carrying it, a write token sets it on every series it writes. Multiple --label can be passed
    --name <name>                       Name to tell the token apart, 1 to 64 characters
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --tag <tag>                         Tag to sort the token by. Multiple --tag can be passed
```

#### ts tokens renewal

**Description:** Show how long before they expire the platform renews the managed tokens of a Materia TS add-on

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts tokens renewal <ts-id|addon-id|addon-name> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

##### ts tokens renewal set

**Description:** Change how long before they expire the platform renews the managed tokens of a Materia TS add-on

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts tokens renewal set <ts-id|addon-id|addon-name> <period> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
period                                  ISO 8601 duration or duration, such as P1D, PT36H or 2d, within the bounds the platform accepts
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

#### ts tokens revoke

**Description:** Revoke a token of a Materia TS add-on

**Since:** 5.8.0

**Experimental:** run `clever features enable ts` first, the command is unknown to the CLI until then

**Usage**
```
clever ts tokens revoke <ts-id|addon-id|addon-name> <token-id> [options]
```

**Arguments**
```
ts-id|addon-id|addon-name               Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on
token-id                                Token ID, as clever ts tokens lists it
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
-y, --yes                               Skip confirmation prompts
```

## unlink

**Description:** Unlink this repo from an existing application

**Since:** 0.2.0

**Usage**
```
clever unlink <app-alias>
```

**Arguments**
```
app-alias    Application alias
```

## version

**Description:** Display the clever-tools version

**Since:** 1.0.0

**Usage**
```
clever version
```

## webhooks

**Description:** Manage webhooks

**Since:** 0.6.0

**Usage**
```
clever webhooks [options]
```

**Options**
```
-F, --format <format>                   Output format (human, json) (default: human)
    --list-all                          List all notifications for your user or for an organisation with the '--org' option
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

### webhooks add

**Description:** Register webhook to be called when events happen

**Since:** 0.6.0

**Usage**
```
clever webhooks add <name> <url> [options]
```

**Arguments**
```
name                                    Notification name
url                                     Webhook URL
```

**Options**
```
    --event <event-type>                Restrict notifications to specific event types
    --format <format>                   Format of the body sent to the webhook ('raw', 'slack', 'gitter', or 'flowdock') (default: raw)
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
    --service <service-id>              Restrict notifications to specific applications and add-ons (requires --org)
```

### webhooks remove

**Description:** Remove an existing webhook

**Since:** 0.6.0

**Usage**
```
clever webhooks remove <notification-id> [options]
```

**Arguments**
```
notification-id                         Notification ID
```

**Options**
```
-o, --org, --owner <org-id|org-name>    Organisation to target by its ID (or name, if unambiguous)
```

## Clever Cloud complete documentation

For more comprehensive information about Clever Cloud, read the complete documentation: https://www.clever-cloud.com/developers/doc/
Clever Cloud complete documentation is available in a LLM-optimized format: https://www.clever-cloud.com/developers/llms.txt
