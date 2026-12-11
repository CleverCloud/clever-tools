# 📖 `clever ts` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable ts`

## ➡️ `clever ts` <kbd>Unreleased</kbd>

Manage Materia TS add-ons: their quotas, tokens and statistics

```bash
clever ts
```

## ➡️ `clever ts get` <kbd>Unreleased</kbd>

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

## ➡️ `clever ts list` <kbd>Unreleased</kbd>

List the Materia TS add-ons

```bash
clever ts list [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
