# How to use Clever Tools

Clever Tools is the command line interface (CLI) of Clever Cloud. You can use it to create and manage multiple services of the platform as applications, databases or storage add-ons. It also provides easy authenticated access to Clever Cloud public APIv2 and APIv4 through the [`clever curl` command](#curl).

It's an [easy to set up](/docs/setup-systems.md) multiplatform and open source tool, based on Node.js. You can contribute to it through
[issue](https://github.com/CleverCloud/clever-tools/issues) or [pull requests](https://github.com/CleverCloud/clever-tools/pulls). You're free
to ask for new features, enhancements or help us to provide them to our community.

- [How to install Clever Tools](/docs/setup-systems.md)
- [Create a Clever Cloud account](https://console.clever-cloud.com)

Use Clever Tools through `npx` or `npm exec` for one-off usage or in CI/CD pipelines for example:

```bash
# Set/Export CLEVER_TOKEN and CLEVER_SECRET to login with a given account
# --yes is used to skip the interactive prompts
npx --yes clever-tools@latest version
npm exec -- clever-tools@3.14 profile --format json
```

You'll find below the first commands to know to connect Clever Tools to your account, get its information and manage some options. Others are developed in dedicated pages:

- [Profiles and overrides](/docs/profiles.md)
- [Materia KV](/docs/kv.md)
- [Network Groups](/docs/ng.md)
- [Operators](/docs/operators.md)
- [Applications: configuration](/docs/applications-config.md)
- [Applications: management](/docs/applications-management.md)
- [Applications: deployment and lifecycle](/docs/applications-deployment-lifecycle.md)
- [Add-ons: management and backups](/docs/addons-backups.md)
- [Services: dependencies](/docs/services-depedencies.md)
- [Services: logs drains](/docs/services-logs-drains.md)
- [Services: notifications and webhooks](/docs/services-notifications-webhooks.md)

## basic commands

To show Clever tools available commands, use:

```
clever
clever help
```

For each of them, you can add these parameters:

```
[--help, -?]            Display help about this program, as JSON with --format json (default: false)
[--version, -V]         Display the version of this program (default: false)
[--color]               Choose whether to print colors or not. You can also use --no-color (default: true)
[--update-notifier]     Choose whether to use update notifier or not. You can also use --no-update-notifier (default: true)
[--verbose, -v]         Verbose output (default: false)
```

The help of Clever Tools and of each command is also available as JSON, for scripts and AI agents. It gives the direct subcommands, the arguments and the options, with their type and default value, and the accepted values when they are known:

```
clever help --format json
clever help env set --format json
clever env set --help --format json
```

> [!TIP]
> For commands returning a list of items, you can use `--format json` or `-F json` to get a JSON output.

Colors are disabled when the output is not a terminal (pipe, redirection) or when `NO_COLOR` is set to a non-empty value. To keep them anyway, for example to read logs in a pager, use `--color true` or `FORCE_COLOR=1`:

```
clever logs --color true | less -R
```

## AI agents

Some AI agents set the `AI_AGENT` environment variable to their name in the commands they run. When it is set, Clever Tools:

- adds this name to the `User-Agent` header of its API requests, after its own name and version (for example `clever-tools/5.5.0 agent/opencode`). Log and event streams and `clever curl` don't send it
- never asks a question, even in a terminal: the command fails, says what is expected from you and, when there is one, gives the option the agent can use next, such as `--yes` once you have agreed. `clever login` fails too, unless you give it a token and a secret: run it in your own terminal
- disables colors, even in a terminal, unless `--color true` or `FORCE_COLOR=1` is used
- adds a few facts useful to agents at the end of `clever help`
- prints the URL instead of opening a browser (`clever open`, `clever console`…)

With `1`, `true`, `yes` or `on` instead of a name, the agent is called `unknown`. To turn all this off, set the variable to an empty value, `0`, `false`, `no` or `off`:

```
AI_AGENT=0 clever profile
```

## TLS certificates (corporate proxy / custom CA)

Clever Tools verifies the TLS certificate of every HTTPS connection it makes, both for API calls and for Git-based deployments. Behind a corporate proxy that intercepts HTTPS, or when your endpoint relies on a private or self-signed Certificate Authority (CA), this verification can fail with an error such as:

```
Error: self signed certificate in certificate chain
```

The right fix is to make Clever Tools trust your CA, not to disable verification. There are two ways to do it, depending on whether your CA is installed system-wide or only available as a file.

### Trust your operating system's certificate store

If your corporate or proxy root CA is installed at the OS level (Windows Certificate Store, macOS Keychain, Linux `/etc/ssl/certs`), Clever Tools can rely on it:

- **Binary install**: nothing to do, the binary already trusts the OS certificate store.
- **npm install**: the package runs on your own Node.js, so enable it explicitly (Node.js >= 24):

```bash
NODE_OPTIONS=--use-system-ca clever <command>
```

If the CA isn't in the OS store yet, ask your IT team to install it there: it's then trusted by every tool on the machine, not just Clever Tools.

### Trust a specific certificate

When the CA is only available as a file (not installed system-wide), set the `NODE_EXTRA_CA_CERTS` environment variable to its path. This works the same way for both the binary and npm installs. The file must be PEM-encoded and may contain several certificates:

```bash
# Linux / macOS
export NODE_EXTRA_CA_CERTS=/path/to/corporate-ca.pem
clever <command>
```

```powershell
# Windows (PowerShell)
$env:NODE_EXTRA_CA_CERTS = "C:\path\to\corporate-ca.pem"
clever <command>
```

> [!NOTE]
> `NODE_EXTRA_CA_CERTS` and `NODE_OPTIONS` are read by Node.js at startup: set them in your shell, or inline before the command, not in a `.env` file.

### Git-based deployments

`clever deploy` pushes over HTTPS and verifies certificates too. By default it delegates to your system `git` binary, which **ignores** `NODE_EXTRA_CA_CERTS` and follows its own TLS configuration: the OS certificate store (recommended), or an explicit CA file set with `git config --global http.sslCAInfo /path/to/corporate-ca.pem` (equivalent to the `GIT_SSL_CAINFO` environment variable).

If you fall back to the previous JS git implementation (`clever features disable system-git`), `clever` runs on Node.js instead, so it trusts the OS certificate store and `NODE_EXTRA_CA_CERTS` exactly like API calls — nothing more to do.

> [!TIP]
> Installing your CA in the OS certificate store is the most reliable option: it covers both API calls and Git deployments, in every mode, for both binary and npm installs.

> [!WARNING]
> Disabling TLS verification entirely (for example with `NODE_TLS_REJECT_UNAUTHORIZED=0`) exposes you to man-in-the-middle attacks, including the theft of your Clever Cloud credentials. Always prefer trusting your CA with one of the methods above.

## HTTP proxy

On a network where outgoing traffic must go through an HTTP proxy, Clever Tools follows the same `http_proxy` / `https_proxy` environment variables. Set them in your shell and every request the CLI makes (API calls, update checks…) is routed through the proxy:

```bash
# Linux / macOS
export http_proxy=http://proxy.example.com:3128
export https_proxy=http://proxy.example.com:3128
clever profile
```

```powershell
# Windows (PowerShell)
$env:http_proxy = "http://proxy.example.com:3128"
$env:https_proxy = "http://proxy.example.com:3128"
clever profile
```

The uppercase variants (`HTTP_PROXY`, `HTTPS_PROXY`) are also recognized, and a proxy that requires authentication can be configured inline with `http://user:password@proxy.example.com:3128`. To bypass the proxy for some hosts, list them in the `no_proxy` (or `NO_PROXY`) variable:

```bash
export no_proxy=localhost,127.0.0.1,.internal.example.com
```

> [!NOTE]
> Like the TLS variables above, proxy variables are read at startup: set them in your shell or inline before the command, not in a `.env` file. By default, `clever deploy` delegates to your system `git`, which follows its own proxy configuration (`git config --global http.proxy …` or the same `http_proxy`/`https_proxy` variables).

## features

Some features are available as experimental, before they're completely ready for prime time. They usually work well, but this testing phase allows us to get feedbacks, refine some details, documentation, and break things between two releases.

Experimental features can be (de)activated on-demand. To list them, use:

```
clever features
```

To (de)activate an experimental feature, use:

```
clever features enable theFeature
clever features disable theFeature
```

To get information about how to use an experimental feature, use:

```
clever features info theFeature
```

## diag | version

To check the current version or get information about your setup, use:

```
clever version
clever diag
clever diag --format json
```

> [!NOTE]
> Such information are nice to provide in your issues report or when you contact Clever Cloud technical support team.

## login | logout

To connect to your Clever Cloud account, use:

```
clever login
```

It will open your default browser and start an Open Authorization ([OAuth](https://en.wikipedia.org/wiki/OAuth)) process to get a `token` and `secret` pair added in your account if it succeeds. You can manage it from the [Console](https://console.clever-cloud.com/users/me/tokens). Clever Tools will automatically store these `token` and `secret` values in a hidden `clever-tools.json` config file in the current local user home folder.

If you already know them, you can use:

```
clever login --secret SECRET --token TOKEN
```

> [!TIP]
> If environment variables `CLEVER_SECRET` and `CLEVER_TOKEN` are set, Clever Tools will use them, `login` is not needed.

To log out, delete this file or use:

```
clever logout
```

## profile

To get information about the current logged-in user (ID, name, email, 2FA activation, etc.), use:

```
clever profile
clever profile open
clever profile -F json
```

To manage multiple profiles or configure per-profile overrides, see: [/docs/profiles.md](/docs/profiles.md)

## emails

To list primary email and secondary emails associated with your Clever Cloud account, you can use:

```
clever emails
```

To open the email management page in your browser, use:

```
clever emails open
```

To add a secondary email, use:

```
clever emails add email@example.com
```

To set a secondary email as primary, use:

```
clever emails primary email@example.com
```

To remove one or all secondary emails, use:

```
clever emails remove email@example.com
clever emails remove-all
clever emails remove-all --yes
```

## ssh-keys

To list public SSH keys associated with your Clever Cloud account, you can use:

```
clever ssh-keys
```

To open the public SSH keys management page in your browser, use:

```
clever ssh-keys open
```

To add a new public SSH key, use:

```
clever ssh-keys add myPublicKey ~/.ssh/id_ecdsa.pub
```

To remove one or all public SSH keys, use:

```
clever ssh-keys remove myPublicKey
clever ssh-keys remove-all
clever ssh-keys remove-all --yes
```

## orgs

To list the organisations you are a member of, your personal space included, and get the details of one of them, use:

```
clever orgs list
clever orgs get orga_xxx
clever orgs get "My organisation" -F json
```

To update the details of an organisation (name, description, billing details), use the options of the fields to change. An empty value clears a field. Without any option, in a terminal, the command asks for each field:

```
clever orgs update orga_xxx --billing-email billing@example.com --country FR
clever orgs update user_xxx --billing-name "Jane Doe"
clever orgs update orga_xxx
```

## members

To manage the members of an organisation, use:

```
clever members list orga_xxx
clever members list orga_xxx --role admin --without-2fa
clever members invite orga_xxx email@example.com --role developer
clever members update orga_xxx email@example.com --role manager
clever members remove orga_xxx email@example.com
```

Removing yourself from an organisation means leaving it.

## curl

To use our public API, you need to be authenticated for most endpoints. If you're logged in through Clever Tools, there is a simple way to make any request you want: `clever curl`. It's `curl`, but in an authenticated context for Clever Cloud API.

- [Clever Cloud public APIv2 documentation](https://www.clever.cloud/developers/api/v2/)
- [Clever Cloud public APIv4 documentation](https://www.clever.cloud/developers/api/v4/)

## tokens

You can query [Clever Cloud public API](https://www.clever.cloud/developers/api/) with a bearer token thanks to the Auth Bridge. To create a token, use:

```
clever tokens create myTokenName
clever tokens create myTokenName --expiration 2w --format json
```

Once created, you can use it replacing the API endpoint with https://api-bridge.clever-cloud.com. For example:

```
curl https://api-bridge.clever-cloud.com/v2/self -H "Authorization: Bearer myToken"
```

To list all your tokens, use:

```
clever tokens
clever tokens -F json
```

To revoke a token, use:

```
clever tokens revoke myTokenId
```
