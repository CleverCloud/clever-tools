# 📖 `clever ts` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable ts`

## ➡️ `clever ts` <kbd>Unreleased</kbd>

List the Materia TS add-ons, show one, and manage their quotas and tokens

```bash
clever ts [<ts-id|addon-id|addon-name>] [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on to show, every one when omitted *(optional)*|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever ts quota` <kbd>Unreleased</kbd>

Show the quotas of a Materia TS add-on and how much of them it uses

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

## ➡️ `clever ts quota set` <kbd>Unreleased</kbd>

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

## ➡️ `clever ts stats` <kbd>Unreleased</kbd>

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
