# 📖 `clever ts` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable ts`

## ➡️ `clever ts` <kbd>Since 5.8.0</kbd>

Manage Materia TS add-ons: their quotas, tokens and statistics

```bash
clever ts
```

## ➡️ `clever ts get` <kbd>Since 5.8.0</kbd>

Get information about a Materia TS add-on: its endpoint, Warp 10 version, quotas and token renewal

```bash
clever ts get <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts list` <kbd>Since 5.8.0</kbd>

List the Materia TS add-ons

```bash
clever ts list [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts quota` <kbd>Since 5.8.0</kbd>

Show the quotas of a Materia TS add-on, how much of them it uses and the limits it accepts

```bash
clever ts quota <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts quota set` <kbd>Since 5.8.0</kbd>

Change the quotas of a Materia TS add-on

```bash
clever ts quota set <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--max-active-series` `<count>`|Distinct series the add-on can write to in a calendar month (UTC)|
|`--max-points-per-day` `<count>`|Data points the add-on can write per day, enforced as a sustained rate|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts stats` <kbd>Since 5.8.0</kbd>

Show the statistics of a Materia TS add-on, step by step: series, bytes stored, bytes read, points written

```bash
clever ts stats <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`--after`, `--since` `<after>`|Start of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), three days before its end by default|
|`--before`, `--until` `<before>`|End of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), the end of the last complete step by default|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--interval` `<interval>`|Step (ISO 8601 duration, duration, e.g.: 1h), at least ten minutes and a multiple of ten minutes, one hour by default|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts tokens` <kbd>Since 5.8.0</kbd>

List the tokens of a Materia TS add-on, their values only with --format json

```bash
clever ts tokens <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--include-expired`|List the expired tokens too|
|`--include-revoked`|List the revoked tokens too|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

### Notes

The table leaves the token values out, but `--format json` prints them: don't paste this output in an issue or a log.

## ➡️ `clever ts tokens create` <kbd>Since 5.8.0</kbd>

Create a token on a Materia TS add-on, and print its value

```bash
clever ts tokens create --kind <kind> <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`--kind` `<kind>`|Whether the token reads or writes the series of the add-on (read, write) **(required)**|
|`--description` `<description>`|What the token is for, 1 to 256 characters, which cannot be changed later|
|`-e`, `--expiration` `<expiration>`|Date or duration until the token expires (e.g.: 1h, 4d, 2w, 6M), one month when omitted|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--label` `<name=value>`|Label filter, as name=value, fixed for the token life: a read token only reads the series carrying it, a write token sets it on every series it writes. Multiple --label can be passed|
|`--name` `<name>`|Name to tell the token apart, 1 to 64 characters|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--tag` `<tag>`|Tag to sort the token by. Multiple --tag can be passed|

### Notes

The command prints the value of the new token, which can't be read back from the table of `clever ts tokens`: store it securely, and don't paste this output in an issue or a log.

## ➡️ `clever ts tokens renewal` <kbd>Since 5.8.0</kbd>

Show how long before they expire the platform renews the managed tokens of a Materia TS add-on

```bash
clever ts tokens renewal <ts-id|addon-id|addon-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts tokens renewal set` <kbd>Since 5.8.0</kbd>

Change how long before they expire the platform renews the managed tokens of a Materia TS add-on

```bash
clever ts tokens renewal set <ts-id|addon-id|addon-name> <period> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|
|`period`|ISO 8601 duration or duration, such as P1D, PT36H or 2d, within the bounds the platform accepts|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts tokens revoke` <kbd>Since 5.8.0</kbd>

Revoke a token of a Materia TS add-on

```bash
clever ts tokens revoke <ts-id|addon-id|addon-name> <token-id> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on|
|`token-id`|Token ID, as clever ts tokens lists it|

### ⚙️ Options

|Name|Description|
|---|---|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-y`, `--yes`|Skip confirmation prompts|
