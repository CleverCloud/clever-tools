# clever-tools changelog

## [5.8.0](https://github.com/CleverCloud/clever-tools/compare/5.7.0...5.8.0) (2026-12-18)


### 🚀 Features

* **k8s:** add `k8s resume`, `reconcile` and `redeploy`, and tell how to resume a FAILED cluster ([c29ab57](https://github.com/CleverCloud/clever-tools/commit/c29ab57b3607fcfb007b65cf621d84d77614b350))
* **k8s:** add node auto-provisioning with Karpenter ([e8fbacc](https://github.com/CleverCloud/clever-tools/commit/e8fbacc985e717fcc7485fd68a0205ef79a3736c))
* **k8s:** add node group labels, taints, --name, --drain-policy and `k8s nodegroups nodes` ([2245c4a](https://github.com/CleverCloud/clever-tools/commit/2245c4aa8e7d6ff729324efe8bf46d6a72311c44))
* **k8s:** add zone, network group, ceilings, JSON to create, --watch to resume/reconcile/redeploy ([7a8bac7](https://github.com/CleverCloud/clever-tools/commit/7a8bac75178cae3ff08a156b1f42ba5e15d2c0be))
* **k8s:** deprecate the autoscaling options replaced by node auto-provisioning ([f47026a](https://github.com/CleverCloud/clever-tools/commit/f47026aeb57d67245007aac29c550fd9ebb3b1f7))
* **k8s:** offer upgrades in `k8s version check`, add --workers, --scope and --drain-policy ([c80eca8](https://github.com/CleverCloud/clever-tools/commit/c80eca834725dcf150b63324d7b8db1f2e909ac2))
* **k8s:** show more in activity, get and list, warn on delete, add get-kubeconfig --endpoint ([0d1907e](https://github.com/CleverCloud/clever-tools/commit/0d1907ebb725a6f6ccd32f2d25f97c7fc90665f0))
* **k8s:** update storage, control plane and ceilings, remove add-persistent-storage and autoscaling ([1494606](https://github.com/CleverCloud/clever-tools/commit/14946067041e273d08ed21dc3de0d84ee5bae1a9))
* **ts:** add the quota subcommands ([b984fa9](https://github.com/CleverCloud/clever-tools/commit/b984fa94b498c69060f2f3cfd67bd761e7042e25)), closes [#1330](https://github.com/CleverCloud/clever-tools/issues/1330)
* **ts:** add the stats subcommand ([54895ba](https://github.com/CleverCloud/clever-tools/commit/54895bafd42b57e72481db3d7ef5bb6123639ec3)), closes [#1330](https://github.com/CleverCloud/clever-tools/issues/1330)
* **ts:** add the tokens renewal subcommands ([92c4e8c](https://github.com/CleverCloud/clever-tools/commit/92c4e8c662c220bcbb95567d4ae51b13e1351840)), closes [#1330](https://github.com/CleverCloud/clever-tools/issues/1330)
* **ts:** add the tokens subcommands ([5963952](https://github.com/CleverCloud/clever-tools/commit/5963952c91355557f3d30c1ec1e8bc0f0e46b402)), closes [#1330](https://github.com/CleverCloud/clever-tools/issues/1330)
* **ts:** add the ts command group ([0e50fb9](https://github.com/CleverCloud/clever-tools/commit/0e50fb9cef06b366cb51a94ae99ea6c524d0db22)), closes [#1330](https://github.com/CleverCloud/clever-tools/issues/1330)


### 🐛 Bug Fixes

* **k8s:** count GB like the API in `k8s quota` and give its JSON output in vCPU and GB ([a0167e0](https://github.com/CleverCloud/clever-tools/commit/a0167e06c8c0c172ddd6af2806e753bf4f8e959a))
* **k8s:** resolve clusters and node groups by name or ID, and leave value checks to the API ([553b5b8](https://github.com/CleverCloud/clever-tools/commit/553b5b80480a56b59533020651a1a1802adc9ca7))

## [5.7.0](https://github.com/CleverCloud/clever-tools/compare/5.6.0...5.7.0) (2026-12-14)


### 🚀 Features

* **curl:** replace the hand-written help with the generated one, with the arguments ([0c787b3](https://github.com/CleverCloud/clever-tools/commit/0c787b346bc96a6a9aa9f836e80665f4538479fc))
* disable colors when an AI agent runs the CLI ([d757f27](https://github.com/CleverCloud/clever-tools/commit/d757f27956b37bb0d86da13c68c626852cd839c2))
* **help:** add a JSON output for the help of the CLI and of each command ([aef4792](https://github.com/CleverCloud/clever-tools/commit/aef479259d633781bd7e0c0bfcad92018ae69d21))
* **help:** add facts for AI agents to the root help when one runs the CLI ([3ba94e5](https://github.com/CleverCloud/clever-tools/commit/3ba94e5608c4a937a712cf52816cd2ff83ea16ce))
* identify the CLI and the AI agent running it in the User-Agent of API requests ([b5415f1](https://github.com/CleverCloud/clever-tools/commit/b5415f14df15cfba241c45a725e45bca15082e43))
* never ask a question when an AI agent runs the CLI ([5494a0f](https://github.com/CleverCloud/clever-tools/commit/5494a0ff31b47775e53d36b0446b634a51829b68))
* print the update command in version check when an AI agent runs the CLI ([6b88586](https://github.com/CleverCloud/clever-tools/commit/6b885860ea420eab2cacbc917c74331e9eb7ecf9))
* print the URL instead of opening a browser when an AI agent runs the CLI ([6645b76](https://github.com/CleverCloud/clever-tools/commit/6645b76c83dcd1fbb5ee98db31c0df96728ac78a))


### 🐛 Bug Fixes

* **cli:** tell which feature to enable when a command is behind a disabled flag ([bf432c1](https://github.com/CleverCloud/clever-tools/commit/bf432c168e0dc9ede2390a1393048097bbf9e958))
* **cli:** tell which feature to enable when an option is behind a disabled flag ([b47b2d1](https://github.com/CleverCloud/clever-tools/commit/b47b2d1ca520471c2062da5d28e9676e8501199f))
* **ssh:** exit with the code of ssh after an interactive session ([f10ce90](https://github.com/CleverCloud/clever-tools/commit/f10ce9052bf9927235c8bab983d365a23694673c))

## [5.6.0](https://github.com/CleverCloud/clever-tools/compare/5.5.0...5.6.0) (2026-12-09)

### 🚀 Features

#### 🏷️ Tags

Tag your resources, then filter on them. ([#1312](https://github.com/CleverCloud/clever-tools/issues/1312))

* **`clever tags`**: new command group with `list`, `add`, `remove` and `remove-all` subcommands
* **`clever members tags`**: same subcommands to tag the members of an organisation, and `members list` now shows their tags
* **`--tag` filter** on the list of `applications`, `addon`, `k8s`, `ng` and `members`
* **`--tag` on creation**: `create` and `addon create` set tags on the new resource, `k8s create` and `ng create` accept it several times
* `k8s get` quotes the tags in its output

⚠️ **Behaviour changes**

* `ng create`: `--tags` is replaced by a repeatable `--tag`
* `k8s update`: `--tag` is removed, use `clever tags add` and `clever tags remove` instead

#### 🔎 Elasticsearch clusters

Support for the new Elasticsearch clusters product. It is not the same as the Elasticsearch add-on.

* **`clever es`**: new command group to manage Elasticsearch clusters, with `list`, `get`, `create` and `delete` subcommands

### 🐛 Bug Fixes

* **activity:** don't crash on live events with `--follow`
* Encode the values put in the path of local API endpoints

## [5.5.0](https://github.com/CleverCloud/clever-tools/compare/5.4.0...5.5.0) (2026-11-19)


### 🚀 Features

* **members:** add the invite subcommand ([0ddd174](https://github.com/CleverCloud/clever-tools/commit/0ddd17416d27602fbfff41a32be18800c26e2d36))
* **members:** add the list subcommand ([d8e1c10](https://github.com/CleverCloud/clever-tools/commit/d8e1c102b8dafbe6fbadab8578409268d7cb34c9))
* **members:** add the remove subcommand ([b0cd55d](https://github.com/CleverCloud/clever-tools/commit/b0cd55d8ca01ca9d611be18fb42692c990095b31))
* **members:** add the update subcommand ([6113a10](https://github.com/CleverCloud/clever-tools/commit/6113a102a6ef093420981f2fb157df42a7eb00a6))
* **orgs:** add the get subcommand ([553f51c](https://github.com/CleverCloud/clever-tools/commit/553f51cd6140bb12d590c9a3b122e5b4b4bc252a))
* **orgs:** add the list subcommand ([9aac436](https://github.com/CleverCloud/clever-tools/commit/9aac436df4d9eff58c8c983c678d67aaabc89a68))
* **orgs:** add the orgs command group ([4af0485](https://github.com/CleverCloud/clever-tools/commit/4af0485ee12e5311cab0fcb1ecac22f0375d561d))
* **orgs:** add the update subcommand ([703cfe1](https://github.com/CleverCloud/clever-tools/commit/703cfe13b88db94378dce9035d8fa0bfea78abee))
* **rebuild:** add the rebuild command, same as restart --without-cache ([8e1acc8](https://github.com/CleverCloud/clever-tools/commit/8e1acc8b283815643c3b4cce0ba054fc4d3d63df))


### 🐛 Bug Fixes

* **logout:** don't announce a profile switch when the active profile comes from the environment ([0c7bd25](https://github.com/CleverCloud/clever-tools/commit/0c7bd25e6029cdbb43ffd7972eacd34cbb5b7fa6))

## [5.4.0](https://github.com/CleverCloud/clever-tools/compare/5.3.0...5.4.0) (2026-11-05)


### 🚀 Features

* **ssh:** add --app-home to run commands from the application folder ([a0acde8](https://github.com/CleverCloud/clever-tools/commit/a0acde8326da042d570b93c7e4839e68f1a4cb9d))


### 💪 Performance Improvements

* **bundle:** bundle with esbuild instead of Rollup ([c598b5b](https://github.com/CleverCloud/clever-tools/commit/c598b5b60ea452cbfa4ba0b72a6e9e9b35145061))
* **cli:** enable the Node compile cache ([1be198f](https://github.com/CleverCloud/clever-tools/commit/1be198f838006c154e08566205e6cdfeaa3dd9e5))
* **create:** load isomorphic-git only when the JS git backend runs ([eb5099f](https://github.com/CleverCloud/clever-tools/commit/eb5099f9bd112c1545552164dea2cb3a14c323b7))
* **kv:** load @redis/client only when running a raw command ([03518ef](https://github.com/CleverCloud/clever-tools/commit/03518efc9db12c4f2619f4c7609b793c3fac4035))
* **proxy:** load undici only when a proxy is configured ([fcc80b9](https://github.com/CleverCloud/clever-tools/commit/fcc80b9556bb83781b8b5414ef03be7569f5fef8))
* **update-notifier:** replace update-notifier with nano-updater ([b012869](https://github.com/CleverCloud/clever-tools/commit/b012869facac304cd4338ab72c87216f00c173a6))

## [5.3.0](https://github.com/CleverCloud/clever-tools/compare/5.2.0...5.3.0) (2026-10-28)


### 🚨 Security

* **deps:** bump Node.js to 24.22.1 and `@yao-pkg/pkg` to 6.24.0 ([7111c6d](https://github.com/CleverCloud/clever-tools/commit/7111c6d2015d848608543636aff3c08b581e96fd)), closes [#1201](https://github.com/CleverCloud/clever-tools/issues/1201)
* **deps:** bump `simple-git` to 4.0.2, `undici` to 8.12.3 and `zod` to 4.6.7 ([d462170](https://github.com/CleverCloud/clever-tools/commit/d4621702ad293f9c6e69299becd49a12dfb2a406), [0d13fb5](https://github.com/CleverCloud/clever-tools/commit/0d13fb54f58ac67c4a4e673be990d7d008589b07), [613082e](https://github.com/CleverCloud/clever-tools/commit/613082ee34d5a2b00723321e99fdf2cdac35b8cd))


### 🚀 Features

* **drain:** add the `drain list` command to list the drains of every application and add-on ([6a3312e](https://github.com/CleverCloud/clever-tools/commit/6a3312e242fb3d8d8a543e8f745eceed696d139c))
* **drain:** display drains in a bordered table with a single `STATUS` column and the recipient as `TARGET URL`, for `drain` and `drain list` ([0e107ac](https://github.com/CleverCloud/clever-tools/commit/0e107ac1010f3ed6c7f554f71fb48dc79e3116a4))
* **drain:** support Sekoia.io as a drain target ([ddb4002](https://github.com/CleverCloud/clever-tools/commit/ddb4002eaeea256cb66272eca8b802915807d994))
* **logs:** add the `--strip-ansi` option ([80827c3](https://github.com/CleverCloud/clever-tools/commit/80827c3f68615f61abbfb89e78f5351a43245c21)), closes [#1198](https://github.com/CleverCloud/clever-tools/issues/1198)
* **terraform:** add the `terraform generate` command, with Java Maven support, as an experimental feature enabled with `clever features enable terraform` ([c71e7a4](https://github.com/CleverCloud/clever-tools/commit/c71e7a4560f350f0c5652a5d2fa511cf91e89a5e), [f1a5f12](https://github.com/CleverCloud/clever-tools/commit/f1a5f12610387fe86e294fad016dad081b461cb3), [c968b4c](https://github.com/CleverCloud/clever-tools/commit/c968b4cb4e85772de2d340eb68a6d468c4f7bfe3))


### 🐛 Bug Fixes

* **color:** honor `--color`, `FORCE_COLOR` and `NO_COLOR` consistently, including when stdout is not a TTY and with the `--param=value` syntax ([c596999](https://github.com/CleverCloud/clever-tools/commit/c59699919e76b5179f4c5259204fa2b3026a8c96), [a6fead7](https://github.com/CleverCloud/clever-tools/commit/a6fead706934eac8a60c396474a50e7b28e963d0), [8264ace](https://github.com/CleverCloud/clever-tools/commit/8264ace6b66afe9fbcfde1fb4d153220857bd115), [5949f1a](https://github.com/CleverCloud/clever-tools/commit/5949f1a69cbe8090a53aa46529c288d557d71f1d))
* **color:** turn off the update-notifier colors with `FORCE_COLOR=0` ([9c67834](https://github.com/CleverCloud/clever-tools/commit/9c678348508bede86c03ba516c5c3105a309d2be))
* **deploy:** stop crashing with `--quiet` and `--exit-on never` ([2257b7b](https://github.com/CleverCloud/clever-tools/commit/2257b7b8e67c80ba2043d0aadc62b015bb0b8b23))
* **env:** split comma-separated names in `env import-vars` ([c238e37](https://github.com/CleverCloud/clever-tools/commit/c238e375496a8a615859054eaf6f652eced8ed35)), closes [#1195](https://github.com/CleverCloud/clever-tools/issues/1195)
* **logs:** strip ANSI codes when colors are disabled ([d49619c](https://github.com/CleverCloud/clever-tools/commit/d49619c271ecf53e0f71b1638c534c75b78d2a43))

## [5.2.0](https://github.com/CleverCloud/clever-tools/compare/5.1.1...5.2.0) (2026-10-15)


### 🚀 Features

* **drain:** add `--type` option to `clever drain` to filter drains by recipient type ([2ab3fed](https://github.com/CleverCloud/clever-tools/commit/2ab3fede05ede4d3bdc57df3629f903b107de903))
* **drain:** show the recipient type in a new `Type` column of the `clever drain` table ([9939653](https://github.com/CleverCloud/clever-tools/commit/99396535d8b0525e47738315a3608a64bc193f54))
* **kv:** make the command generally available ([13abf42](https://github.com/CleverCloud/clever-tools/commit/13abf428692a06c259cb0c7471402d5437de41a4))
* **kv:** run commands through node-redis, some outputs differ from before (see [notes](#520-notes) below) ([1fbebd7](https://github.com/CleverCloud/clever-tools/commit/1fbebd7a064a84a254f01960b4f9a5efdd51b237))
* **logs:** accept `now` as a value for `--since` and `--until` ([e03443c](https://github.com/CleverCloud/clever-tools/commit/e03443c408a99ca9463e68fa21493e8f1a737bfb))


### 🐛 Bug Fixes

* **deploy:** show the pushed refspec on the local commit, not the remote head ([f11a7e7](https://github.com/CleverCloud/clever-tools/commit/f11a7e7716f01c4e3fa70cd497e7125bdc384472))
* **drain:** print the app ID or name instead of `[object Object]` when `--app` targets an app without drains ([63cfbff](https://github.com/CleverCloud/clever-tools/commit/63cfbff82ded1f57fdec1d0506aa25a279355a11))
* **git:** report unresolved commits and refs with a clear error, whichever git backend is used, and whatever the language of git ([2ace81c](https://github.com/CleverCloud/clever-tools/commit/2ace81c43cb893eebf101e850eb9f9a94d820597), [d094522](https://github.com/CleverCloud/clever-tools/commit/d094522be148c0bc6c3fc299d78406c4fa9f0bdc), [fa84d5b](https://github.com/CleverCloud/clever-tools/commit/fa84d5b02dce35632ed2911ff9e27bc4a05d803e))
* **k8s:** recognise UUID cluster and node group IDs ([483b65c](https://github.com/CleverCloud/clever-tools/commit/483b65ce9186fc2745d6de35fc6fad521377e123))
* **kv:** print list replies one element per line ([41e6882](https://github.com/CleverCloud/clever-tools/commit/41e688298ee89522d2abe17067a21031b5cd1214))
* **kv:** refuse the commands a single connection cannot serve ([897e7a9](https://github.com/CleverCloud/clever-tools/commit/897e7a9d91761d0b7d6f519d818c669f73e7811b))
* **kv:** warn when an integer reply may have lost precision ([42fcf8a](https://github.com/CleverCloud/clever-tools/commit/42fcf8ab6df56368ba26e8ea9b1f2d50bbeb929c))
* **operators:** rely on the API to report rolling version tags as up to date ([cb15c2f](https://github.com/CleverCloud/clever-tools/commit/cb15c2f5e9d1baabe01211fd077205d6fe0726e1))

<a id="520-notes"></a>
#### Notes: `kv` output changes

`clever kv` now talks to the database through node-redis instead of ioredis. Replies and errors can differ from 5.1.x:

* Replies no longer depend on the case the command was typed in: `hgetall` and `HGETALL` both print the flat `["field", "value", ...]` list sent by the server.
* `ZRANGE ... WITHSCORES` prints nested `[member, score]` pairs with numeric scores. An `inf` score prints `Infinity` (`null` with `--format json`).
* Integers outside the safe range may be rounded (`INCR` on `9223372036854775806` prints `9223372036854776000`). A warning is now printed on stderr.
* A write is never sent twice: if the connection drops, the command fails with an error, check whether it landed before retrying.
* Errors no longer include the arguments sent, and debug output (`CLEVER_VERBOSE`) only shows the command name, never its arguments or replies.

## [5.1.1](https://github.com/CleverCloud/clever-tools/compare/5.1.0...5.1.1) (2026-10-08)


### 🐛 Bug Fixes

* **cli:** clear FORCE_COLOR when disabling colors ([af6eb3a](https://github.com/CleverCloud/clever-tools/commit/af6eb3a81373882e0a795e49a48b6b13ca966d56))
* **drain:** don't crash when drain backlog is null ([31955ce](https://github.com/CleverCloud/clever-tools/commit/31955cea0647b8c36280af3148e6f40a9f7cbedc)), closes [#1174](https://github.com/CleverCloud/clever-tools/issues/1174)
* **git:** use the HTTP agent matching the remote URL scheme so timeouts also apply to plain HTTP remotes ([bb1052e](https://github.com/CleverCloud/clever-tools/commit/bb1052e779243d4e243bba5fdc5512c834f03bb3))
* **ssh-keys:** don't report success when add fails ([8848bd9](https://github.com/CleverCloud/clever-tools/commit/8848bd939a29d0823ec29593e00a1494c1d7e85b))
* **ssh:** report why the session failed in --command mode ([64ba040](https://github.com/CleverCloud/clever-tools/commit/64ba040087f58ebf63d15598853cde19b6662f32))
* **ssh:** run --command in bash when available, /bin/sh otherwise, instead of $SHELL ([b116cd7](https://github.com/CleverCloud/clever-tools/commit/b116cd7eb0eca6b33231dee83180c6ae118270fa))
* **tokens:** show the "Invalid credentials" hints instead of a misleading login error on 401 responses ([c4d0c25](https://github.com/CleverCloud/clever-tools/commit/c4d0c2520d66edbd54ddc08984af6f733ec041a9))

## [5.1.0](https://github.com/CleverCloud/clever-tools/compare/5.0.2...5.1.0) (2026-10-02)


### 🚀 Features

* **drain:** add `--kind` option to create access logs drains, and display the drain kind in `list` and `get` ([8fa9afc](https://github.com/CleverCloud/clever-tools/commit/8fa9afc2c3e93c40649d862d80afc74b87faca6e), [9c12726](https://github.com/CleverCloud/clever-tools/commit/9c1272630b3afd6675468f91ed8429213713764b))
* **instances:** add command to list application instances ([928edf9](https://github.com/CleverCloud/clever-tools/commit/928edf951b7427beeb5d8ea4ccb2d47b5107f9da))
* **ssh:** add `--instance` option to target a running instance by ID, by number or with `any` ([764b5b0](https://github.com/CleverCloud/clever-tools/commit/764b5b0f3cdebf6b6e652be33dc2f4ac9f744b97), [8502e02](https://github.com/CleverCloud/clever-tools/commit/8502e02b0c2043ebe5658abfd2295bd3a0274936))
* **ssh:** include build VMs when selecting an instance ([6b3b2be](https://github.com/CleverCloud/clever-tools/commit/6b3b2be1f81e9c5ac4e981969e84e2eb0e73cd66))


### 🐛 Bug Fixes

* **logs, accesslogs, instances, tokens:** accept a plain number of seconds as a duration in `--since`, `--until` and `--expiration` ([2f7426a](https://github.com/CleverCloud/clever-tools/commit/2f7426aa4d810dac67ce15d70f6c7685df19dbea))
* **docker:** ship git in the final image ([8442de5](https://github.com/CleverCloud/clever-tools/commit/8442de59e68f60e9e2f1e8959cffe22e2f0d1831), [7a101d8](https://github.com/CleverCloud/clever-tools/commit/7a101d8cdcbc3b1bc2e630e87a860e4de2d44441)), closes [#1155](https://github.com/CleverCloud/clever-tools/issues/1155)
* **k8s, kv, ng, operator:** report an ambiguous name like other commands, with the same list of candidates ([2bf0d1b](https://github.com/CleverCloud/clever-tools/commit/2bf0d1bbe0196fbe9b20524a6d2293dba3dc121c), [13624fa](https://github.com/CleverCloud/clever-tools/commit/13624fa48d161a9f8184a62f7242fa7c446a9465), [f8eea4d](https://github.com/CleverCloud/clever-tools/commit/f8eea4dea37e55551ea18b6cdf95d518868b6353), [1287999](https://github.com/CleverCloud/clever-tools/commit/12879999406aed6b9a898cf19aa44510c0162810))

## [5.0.2](https://github.com/CleverCloud/clever-tools/compare/5.0.1...5.0.2) (2026-09-15)


### 🐛 Bug Fixes

* **accesslogs:** only close the JSON array when it has been opened ([8678763](https://github.com/CleverCloud/clever-tools/commit/8678763b1a87105dc34b1c68a0545bbbdfcde38a))
* **accesslogs:** open the JSON array once across reconnections ([bb7def6](https://github.com/CleverCloud/clever-tools/commit/bb7def6ceb4612d618e26788d7d978f498af423a))
* **accesslogs:** reconnect the stream when the API cuts it ([6ee77bb](https://github.com/CleverCloud/clever-tools/commit/6ee77bb584f667f575abe64ded75e46b673e6273))

## [5.0.1](https://github.com/CleverCloud/clever-tools/compare/5.0.0...5.0.1) (2026-09-14)


### 🐛 Bug Fixes

* **docker:** add git dependency now that the CLI uses system-git by default ([5acc798](https://github.com/CleverCloud/clever-tools/commit/5acc79837cbdeb2112c6a49b658a761db7d5d975))

### 🤖 Continuous Integration

* **aur:** widen npm registry retry window to survive publish delay ([6319356](https://github.com/CleverCloud/clever-tools/commit/63193564a72b98257d06fca46c7d227f6979661d))
* bump github actions to their latest majors, silence node20 warnings ([3b5d22e](https://github.com/CleverCloud/clever-tools/commit/3b5d22e30755401f9daa1b8f7dbafaf4fbd105e0))

## [5.0.0](https://github.com/CleverCloud/clever-tools/compare/4.11.0...5.0.0) (2026-09-11)


### ⚠ BREAKING CHANGES

* **node:** Node.js 22 -> 24. Users installing via npm now need Node.js 24+ (binary users are unaffected, Node is embedded).

### 📦 Release

* **aur:** publish a Node.js flavored clever-tools package ([e7d3739](https://github.com/CleverCloud/clever-tools/commit/e7d37391bb374a6017959e979365c289451c6381))

### 🚀 Features

* **accesslogs:** display TCP and SSH access logs ([2303f5a](https://github.com/CleverCloud/clever-tools/commit/2303f5ab22e63594a8a7bce3f96909deaf5c7ac1))
* **accesslogs:** keep HTTP paths aligned whatever the method length ([f52c75b](https://github.com/CleverCloud/clever-tools/commit/f52c75ba2a66222dcb9732af02f494fae602bef6))
* **drain:** support Splunk HEC as a drain target ([3ceced3](https://github.com/CleverCloud/clever-tools/commit/3ceced38d423677d278b9effd731587bf6827458))
* **features:** enable and mark the system git backend as stable ([4dd190a](https://github.com/CleverCloud/clever-tools/commit/4dd190ac0e4628c605a0c9182523f70d401f91ac), [3d9ebf5](https://github.com/CleverCloud/clever-tools/commit/3d9ebf5c09cc25aac6cb46337d158cc6a945edce))
* notify updates, even in binary builds, with the new update documentation page ([aa40bbf](https://github.com/CleverCloud/clever-tools/commit/aa40bbf43680ebc34ef1043bd13ab0181ff89cc0), [046e4d9](https://github.com/CleverCloud/clever-tools/commit/046e4d984371f8b3136b664451237a8863ab2c57))
* **proxy:** honor http_proxy/https_proxy environment variables ([d7fe1bf](https://github.com/CleverCloud/clever-tools/commit/d7fe1bf3a18c3846592f5e7c3467f83be4846cd3)), closes [#1050](https://github.com/CleverCloud/clever-tools/issues/1050)


### 🐛 Bug Fixes

* **login:** continue when browser launch fails ([2e6cfea](https://github.com/CleverCloud/clever-tools/commit/2e6cfeaefb8154692a670153d0d3b44b69741eec)), closes [#939](https://github.com/CleverCloud/clever-tools/issues/939)
* **ssh:** forbid password authentication fallback ([80efad0](https://github.com/CleverCloud/clever-tools/commit/80efad068ab1e889cbbb5d1cd7244096725b4b01))
* **ssh:** make --identity-file actually present the requested key ([ce23abc](https://github.com/CleverCloud/clever-tools/commit/ce23abc8cc3099e15052e94fd4fa1655025caa78))

## [4.11.0](https://github.com/CleverCloud/clever-tools/compare/4.10.0...4.11.0) (2026-06-30)


### 🚀 Features

* **accesslogs:** restore CLF output format ([f4f524b](https://github.com/CleverCloud/clever-tools/commit/f4f524b70e28d9d7d95483a062dd8af069dea576))
* **commands:** make since field required with null for unreleased ([baaf9b2](https://github.com/CleverCloud/clever-tools/commit/baaf9b29438a1d31c2fc5b146aa1f31eba43ec0f))
* **drain:** add `drain check` command to test a recipient ([efb6fc1](https://github.com/CleverCloud/clever-tools/commit/efb6fc13a28696228dc69e99d94b31b248722efe))
* **drain:** support Better Stack as a drain target ([856af7c](https://github.com/CleverCloud/clever-tools/commit/856af7c0fe2f88a433365856980e3cdfc30b6397))
* **k8s:** suggest --target when k8s version update needs a terminal ([a41dcc5](https://github.com/CleverCloud/clever-tools/commit/a41dcc503ea08a648eddc22c91b8e715ee910999))
* **oauth-consumers:** suggest --rights when selecting rights needs a terminal ([9b1a782](https://github.com/CleverCloud/clever-tools/commit/9b1a782fab64b514bc6662efc70f8532233b68a1))
* **operators:** suggest --target when operator version update needs a terminal ([9f7f7cb](https://github.com/CleverCloud/clever-tools/commit/9f7f7cbdddb980972ea8921c5256648baee86604))
* **profile:** suggest --alias when profile switch needs a terminal ([dfb3ffa](https://github.com/CleverCloud/clever-tools/commit/dfb3ffaa16404977f3df65130090df0c64fba6d3))
* **tls:** trust system and custom CA certificates ([8fe9e48](https://github.com/CleverCloud/clever-tools/commit/8fe9e4826d2f5fff0eac1c6457482eac18ad5d54))


### 🐛 Bug Fixes

* **cli:** stop printing valid positional args as undefined errors ([90b0f5d](https://github.com/CleverCloud/clever-tools/commit/90b0f5d222cdef872b37e98ea994463998246bac))
* **git:** point worktree users to the system git backend ([050c991](https://github.com/CleverCloud/clever-tools/commit/050c991e8d6ed88883a6cd1b99a4afe4a1aab726))
* **prompts:** surface a clear error when prompts run without a TTY ([b08f2b9](https://github.com/CleverCloud/clever-tools/commit/b08f2b9a66451aaf1a883ee1e3329a96ef5daf64)), closes [#1092](https://github.com/CleverCloud/clever-tools/issues/1092)
* **tls:** surface TLS verification errors instead of masking them ([2dbca22](https://github.com/CleverCloud/clever-tools/commit/2dbca22734393de2e5a08047fbb14cb7000fbf61))

## [4.10.0](https://github.com/CleverCloud/clever-tools/compare/4.9.0...4.10.0) (2026-05-07)


### 🚀 Features

* **addon:** add --org option to `addon providers show` ([1617f8b](https://github.com/CleverCloud/clever-tools/commit/1617f8bb90f2ae6b8b06460942eb29390f6bd8c0))
* **addon:** add --org option to `addon providers` ([e058a47](https://github.com/CleverCloud/clever-tools/commit/e058a47e6eb5357a0929bb9879ce20b64e9bd6b9))


### 🐛 Bug Fixes

* **addon:** use --org to validate the allowed zones with `addon create` ([0899e34](https://github.com/CleverCloud/clever-tools/commit/0899e34e62128eac65a80bc0200810c756a6231a))

## [4.9.0](https://github.com/CleverCloud/clever-tools/compare/4.8.0...4.9.0) (2026-04-28)


### 🚀 Features

* **k8s:** add activity command ([52d5f3a](https://github.com/CleverCloud/clever-tools/commit/52d5f3a3ab2006adc5851c1809fbb31590aa96e8))
* **k8s:** add nodegroups command, with create, list, get, update and delete ([3a7e0d5](https://github.com/CleverCloud/clever-tools/commit/3a7e0d5a536587476ee034f9c3b61e083b3c77b7))
* **k8s:** add quota command ([90413de](https://github.com/CleverCloud/clever-tools/commit/90413def1c505eaab98ffee34806e1f8692fae76))
* **k8s:** add update command ([c0ec4b9](https://github.com/CleverCloud/clever-tools/commit/c0ec4b90a1433d715c5216f3d9a80c07f2807f10))
* **k8s:** add version command, with check and update ([d101ced](https://github.com/CleverCloud/clever-tools/commit/d101ced6823eaad47e3fa028c4d059fc98266478))
* **k8s:** enrich create with topology, flavor, version, autoscaling, storage and node group ([8fa1205](https://github.com/CleverCloud/clever-tools/commit/8fa1205c3aec28c28db0380225dafa52eeb34de2))
* **k8s:** enrich get output with topology, features, node groups and load balancers ([f01adce](https://github.com/CleverCloud/clever-tools/commit/f01adce97cedb9fecc79f5994ec0e471d9e143f5))
* **otoroshi:** add open swaggerui subcommand ([80ee4f8](https://github.com/CleverCloud/clever-tools/commit/80ee4f817cdef10b354d24ee2e49d637c9df620a))
* **otoroshi:** add Swagger URL in get command ([9007848](https://github.com/CleverCloud/clever-tools/commit/90078485ec4290003a1f1b812d5bfc869ea74459))
* **parsers:** add flavor:count parser ([6024a99](https://github.com/CleverCloud/clever-tools/commit/6024a992b80b768fa55ed85f3db95d1915e74ce9))

## [4.8.0](https://github.com/CleverCloud/clever-tools/compare/4.7.1...4.8.0) (2026-04-09)


### 🚀 Features

* **oauth-consumers:** add oauth-consumers commands ([13ae147](https://github.com/CleverCloud/clever-tools/commit/13ae14760e8fe3b4d6d2777a61afcdfebc892d75))
* **drain:** add --addon option to target add-on drains ([4e40c24](https://github.com/CleverCloud/clever-tools/commit/4e40c24f461197d810ec7280e1a09aa796630723))


### 🐛 Bug Fixes

* **ng:** adapt to @clevercloud/client v12 API change for peer config ([ee306a0](https://github.com/CleverCloud/clever-tools/commit/ee306a0c04fbe491209984ab4908754f92d68fc2))

## [4.7.1](https://github.com/CleverCloud/clever-tools/compare/4.7.0...4.7.1) (2026-03-18)


### 🐛 Bug Fixes

* **drain:** add type in argument description ([fa99403](https://github.com/CleverCloud/clever-tools/commit/fa9940344c02e03647d82479dde711b48f5c86c4))

## [4.7.0](https://github.com/CleverCloud/clever-tools/compare/4.6.1...4.7.0) (2026-03-11)


### 🚀 Features

* **drain:** improve drain info display with dynamic units and retry fields ([a447bc0](https://github.com/CleverCloud/clever-tools/commit/a447bc0f48445d152b19622850ea83b46901adc8))
* **ssh:** add --command option for remote command execution ([bf1f199](https://github.com/CleverCloud/clever-tools/commit/bf1f1990fed50e52b0504e81eadaddd8e37a77ba))
* **ssh:** add interactive instance selection prompt ([9fdf552](https://github.com/CleverCloud/clever-tools/commit/9fdf55290a4475b5afd6af3f3f5d699f50a87ad2))


### 🐛 Bug Fixes

* **database:** use Node.js pipeline for backup download streaming ([f3068c1](https://github.com/CleverCloud/clever-tools/commit/f3068c1c6374b0271216269474a55e75ab5ca86a))
* **deploy:** handle detached HEAD in system git implementation ([b7ac511](https://github.com/CleverCloud/clever-tools/commit/b7ac511df39b4b5302694b381882fffe376614e5))

## [4.6.1](https://github.com/CleverCloud/clever-tools/compare/4.6.0...4.6.1) (2026-02-19)


### 🐛 Bug Fixes

* change file mode in config update ([32aca3d](https://github.com/CleverCloud/clever-tools/commit/32aca3df749bd642ceb2b937cb20fd18cac6c508)), closes [#1054](https://github.com/CleverCloud/clever-tools/issues/1054)

## [4.6.0](https://github.com/CleverCloud/clever-tools/compare/4.5.3...4.6.0) (2026-02-18)


### 🚀 Features

* **profile:** add multi-profile support with profile listing/switching and improved profile display ([9ab4ec0](https://github.com/CleverCloud/clever-tools/commit/9ab4ec065c3658eba451af388ce67842f949ddda), [81d88e6](https://github.com/CleverCloud/clever-tools/commit/81d88e6a1c5f1b72d9812b7473fa1bfca8114e2f), [a6c4e0f](https://github.com/CleverCloud/clever-tools/commit/a6c4e0f7fbf6d9ff78afbb7094fe7f86a0c66dd3), [42c3902](https://github.com/CleverCloud/clever-tools/commit/42c3902c1c167b6d1f4904432e21da61c9e2c461))
* **login:** add per-profile endpoint/OAuth overrides ([4bf584a](https://github.com/CleverCloud/clever-tools/commit/4bf584ad6c6516e11cf76b198d7270788b13fd01))
* **deploy:** add optional system Git support behind a feature flag ([037ce42](https://github.com/CleverCloud/clever-tools/commit/037ce42093e030ff91e824acd4126d6e1c566954))
* **config-provider:** add config-provider commands ([1cd696f](https://github.com/CleverCloud/clever-tools/commit/1cd696fd389ee774b9ea64dfc78fde1ed18fea5e)), closes [#1027](https://github.com/CleverCloud/clever-tools/issues/1027)
* **logs:** migrate addon logs to v4 API ([943e698](https://github.com/CleverCloud/clever-tools/commit/943e69818427e83b0ba6c4d3973c14d455efbf54))
* **skill:** package clever-tools as an AI assistant skill ([4eca249](https://github.com/CleverCloud/clever-tools/commit/4eca24997715b0b6dabd4545204194b5c7a7d5e2))


### 🐛 Bug Fixes

* **accesslogs:** re-raise SIGINT after closing log stream ([de81d6e](https://github.com/CleverCloud/clever-tools/commit/de81d6e04a477331afc5f6b29778ff49194749b8))
* **addon:** fix Matomo add-on creation ([3f20b65](https://github.com/CleverCloud/clever-tools/commit/3f20b659ff4b65440f00fd5ff84ac6ec768a42e8))
* **addon:** fix schema validation for multiple add-on options ([4c18511](https://github.com/CleverCloud/clever-tools/commit/4c185117f4ba86df53800121982e1ee11e2fdb4d))
* **deploy:** prevent unwanted refs/remotes/origin/master creation ([c1da628](https://github.com/CleverCloud/clever-tools/commit/c1da6288940d567bde79fbc8f407669c63b5f0dc)), closes [#933](https://github.com/CleverCloud/clever-tools/issues/933)
* **link:** fix error when linking apps with duplicate alias ([0adbfad](https://github.com/CleverCloud/clever-tools/commit/0adbfad1631112db3b0fbb158aa6379429b570cd)), closes [#222](https://github.com/CleverCloud/clever-tools/issues/222)
* **tokens:** fix token creation with default value (1y) ([e4cf46c](https://github.com/CleverCloud/clever-tools/commit/e4cf46ca931d6afec86b3630e981a70ab2e78cc4))

## [4.5.3](https://github.com/CleverCloud/clever-tools/compare/4.5.2...4.5.3) (2026-01-19)

This release does not contain any changes and claims to be `4.5.2` with the `diag` and `version` commands.

## [4.5.2](https://github.com/CleverCloud/clever-tools/compare/4.5.1...4.5.2) (2026-01-15)


### 🐛 Bug Fixes

* **addon:** fix --addon-version option conflict with global --version flag ([17e91a1](https://github.com/CleverCloud/clever-tools/commit/17e91a11b380f3c78529f03e4b71a17b5b85e92c))
* **webhooks:** require --org when using --service for webhooks and email notifications ([b4be4a0](https://github.com/CleverCloud/clever-tools/commit/b4be4a0aab41a5fdcf1143559bbc23f291290aab))

## [4.5.1](https://github.com/CleverCloud/clever-tools/compare/4.5.0...4.5.1) (2026-01-14)


### 🐛 Bug Fixes

* **ci:** use lowercase options in AUR PKGBUILD template ([cd5febe](https://github.com/CleverCloud/clever-tools/commit/cd5febe04d8d36c2e4606dac71b9fc57ae7b979d)), closes [#708](https://github.com/CleverCloud/clever-tools/issues/708)

## [4.5.0](https://github.com/CleverCloud/clever-tools/compare/4.4.1...4.5.0) (2026-01-14)


### 🚀 Features

* improve --help display ([4007100](https://github.com/CleverCloud/clever-tools/commit/4007100bc7e934074f1ecf03021231dad89a6f2a))


### 🐛 Bug Fixes

* handle undefined deploymentEnded in log watchers ([646aa3b](https://github.com/CleverCloud/clever-tools/commit/646aa3b07b218d52a87615a7c13819c07fc85c39))

## [4.4.1](https://github.com/CleverCloud/clever-tools/compare/4.4.0...4.4.1) (2025-12-02)


### 🐛 Bug Fixes

* don't fail deployment if an application has no domain ([64cd902](https://github.com/CleverCloud/clever-tools/commit/64cd902ed1d87b3370cb14575cb1fa9adb8a770e)), closes [#998](https://github.com/CleverCloud/clever-tools/issues/998)
* **operators:** add Accept header to get-config ([bc54787](https://github.com/CleverCloud/clever-tools/commit/bc547870c49add7b3141d1ed65e5ba94590bd699))

## [4.4.0](https://github.com/CleverCloud/clever-tools/compare/4.3.0...4.4.0) (2025-11-13)


### 🚀 Features

* **drain:** re-enable drain commands with API v4 client integration ([de5a622](https://github.com/CleverCloud/clever-tools/commit/de5a622ff7d100c645a3be419f955ffdbd9e5ae6))
* **operators:** add get-config command to Otoroshi ([9a29da5](https://github.com/CleverCloud/clever-tools/commit/9a29da56ec0807f2f6d225cf3e9587a471a78e0b))

## [4.3.0](https://github.com/CleverCloud/clever-tools/compare/4.2.0...4.3.0) (2025-10-22)


### 🚀 Features

* add k8s command ([ce0cd59](https://github.com/CleverCloud/clever-tools/commit/ce0cd59486f88adb882e211342906c22d24d4852))

## [4.2.0](https://github.com/CleverCloud/clever-tools/compare/4.1.0...4.2.0) (2025-10-21)


### 🚀 Features

* **diag:** add terminal info and improve Windows shell detection ([70cbd57](https://github.com/CleverCloud/clever-tools/commit/70cbd575b820ccf0fbf631fc7f4c9ca45f31a935))
* **logs:** make json-stream format use one liner printer ([a31f832](https://github.com/CleverCloud/clever-tools/commit/a31f832018df00e8d62af7c840f9d44cf8f26edf))
* **ng:** add support for some add-ons with their real ID ([cf47676](https://github.com/CleverCloud/clever-tools/commit/cf476764bb0bb04aaa5d0af1e42ea7c3155f6446))
* **ng:** display domain name in get when a member is in multiple NGs ([16e6289](https://github.com/CleverCloud/clever-tools/commit/16e6289d6a700a81a26c88a7cfdba013c604aae2))

## [4.1.0](https://github.com/CleverCloud/clever-tools/compare/4.0.2...4.1.0) (2025-09-17)


### 🚀 Features

* **domain:** add JSON format support to `clever domain` ([10e68b9](https://github.com/CleverCloud/clever-tools/commit/10e68b9142c38464e24f6db7b953e0bf96616e9e))
* **domain:** add JSON output format to `clever domain favourite` ([6fcfde9](https://github.com/CleverCloud/clever-tools/commit/6fcfde9c8242e5ccaed5269ad35e481ab1d720ef))
* **link:** always print application ID and alias after a link ([4ad3371](https://github.com/CleverCloud/clever-tools/commit/4ad33710dd828ece493b61bcb557037b715aef13))
* **status:** show application runtime ([ff37600](https://github.com/CleverCloud/clever-tools/commit/ff376003544b2ddae4b8f01028e38b010609b1fd))


### 🐛 Bug Fixes

* **accesslogs:** update feature status message from Alpha to Beta testing phase ([be2943b](https://github.com/CleverCloud/clever-tools/commit/be2943b35f92378216fc2703c7f558e27ed0274a))
* **ci:** add missing AUR package template with metadata and source configuration ([483d465](https://github.com/CleverCloud/clever-tools/commit/483d4659cef5a5d25e8f0afb126546c1850287b9))
* **link:** throw an error if an application is already linked ([157f528](https://github.com/CleverCloud/clever-tools/commit/157f5285711f591768377b7c7116c534adfd9c80))
* **logs:** increase retryConfiguration ([ae26646](https://github.com/CleverCloud/clever-tools/commit/ae26646df747a991ba222636432dccce6dda522f))

## [4.0.2](https://github.com/CleverCloud/clever-tools/compare/4.0.1...4.0.2) (2025-09-12)


### 🐛 Bug Fixes

* replace node:util styleText with custom implementation ([90ac587](https://github.com/CleverCloud/clever-tools/commit/90ac5870ac3149ada9132a31ae56e75e789af1ea))

## [4.0.1](https://github.com/CleverCloud/clever-tools/compare/4.0.0...4.0.1) (2025-09-10)


### 🤖 CI Fixes

* **release**: use `CI_TOKEN` instead of `GITHUB_TOKEN` for WinGet publishing ([eefa7d4a](https://github.com/CleverCloud/clever-tools/commit/eefa7d4ad97873aa167701d46d2c5ff822eb9628))
* **build**: add isPreview parameter to build workflow ([53722f1b](https://github.com/CleverCloud/clever-tools/commit/53722f1b97885e0a0711c61475b7b4d98f785c6f))
* **release**: add AUR to known hosts in release workflow ([83fbe2aa](https://github.com/CleverCloud/clever-tools/commit/83fbe2aada4cff338587013780e3c6e4ccd7476e))
* **release**: rename inner directories in "latest" release archives ([9557185](https://github.com/CleverCloud/clever-tools/commit/955718507f6f58778afb6bff4e6ba1cd986db388))

## [4.0.0](https://github.com/CleverCloud/clever-tools/compare/3.14.1...4.0.0) (2025-09-01)


### ⚠ BREAKING CHANGES

* Node.js 18 → 22: Users installing via npm need Node.js 22+
* macOS Binary: Homebrew now distributes ARM-only (Intel users need to use npm)
* Windows Distribution: Moved from Chocolatey/Nexus to WinGet

### 🚀 Features

This release does not contain any use facing new features but it has many underlying changes on the build system, the CI and the dependencies.
More details in [PR #943](https://github.com/CleverCloud/clever-tools/pull/943).

## [3.14.1](https://github.com/CleverCloud/clever-tools/compare/3.14.0...3.14.1) (2025-08-26)


### 🐛 Bug Fixes

* handle correctly add-ons option including "-" ([09c2c50](https://github.com/CleverCloud/clever-tools/commit/09c2c508d998239694f07900c278ff37cd8cd3cd))

## [3.14.0](https://github.com/CleverCloud/clever-tools/compare/3.13.1...3.14.0) (2025-07-29)


### 🚀 Features

* add 'clever-tools' as binary ([e9dd580](https://github.com/CleverCloud/clever-tools/commit/e9dd580978b752d109477429aa110040dc0bf30d))
* **service:** print a message if there is no linked service ([3d4c2bc](https://github.com/CleverCloud/clever-tools/commit/3d4c2bcc4290516b53922635bc440f0af7476bbd))


### 🐛 Bug Fixes

* remove duplicate --format option for operators version check ([9b92ff1](https://github.com/CleverCloud/clever-tools/commit/9b92ff1e08d1fd0f7d047684206df6ac5b26fe4c))
* **service:** only print linked add-ons if --show-all is not true ([5668c08](https://github.com/CleverCloud/clever-tools/commit/5668c08daef3ed304f470923e6f36a9eaa369644))

## [3.13.1](https://github.com/CleverCloud/clever-tools/compare/3.13.0...3.13.1) (2025-06-18)


### 🐛 Bug Fixes

* logs with color ([db3221b](https://github.com/CleverCloud/clever-tools/commit/db3221be205181b591c539db5775ee92d5dd4393))

## [3.13.0](https://github.com/CleverCloud/clever-tools/compare/3.12.0...3.13.0) (2025-06-10)


### 🚀 Features

* **addon:** remove beta status from Keycloak, Matomo, Metabase and Otoroshi ([adc6b5c](https://github.com/CleverCloud/clever-tools/commit/adc6b5c58514b4d5067744d374650f5bdfa8d808))
* **cancel-deploy:** improve display (texts and colors) ([c8614e9](https://github.com/CleverCloud/clever-tools/commit/c8614e9c11eefb41b55635084112cb70d6bbf5e2))
* **config:**
  * add support for "task" config ([deb3e26](https://github.com/CleverCloud/clever-tools/commit/deb3e261c30a5cda0fb9d1ffb88aaca284364aa0))
  * improve display for `list`, `get`, `set` and `update` commands ([e277eb1](https://github.com/CleverCloud/clever-tools/commit/e277eb1916e4d49f6b75ec42e58635aad9e89172))
* **create:** improve display (texts and colors) ([c36ebc9](https://github.com/CleverCloud/clever-tools/commit/c36ebc905e5fde258ab9c7a884e000a23280ad2f))
* **delete:** improve display (texts and colors) ([c8e5c93](https://github.com/CleverCloud/clever-tools/commit/c8e5c93ba92b6d1b0bd6783fae591f04bc48302f))
* **deploy:** improve display (texts and colors) ([1e055f3](https://github.com/CleverCloud/clever-tools/commit/1e055f3ee6ca4b27d53d6864e7071422be43a7ae))
* **emails:** add emails command ([0a5210f](https://github.com/CleverCloud/clever-tools/commit/0a5210fbc88886d0a67c892c872d5c42fdd4e7c7))
* **features:** add `operator` feature for `keycloak`, `matomo`, `metabase` and `otoroshi` ([f782359](https://github.com/CleverCloud/clever-tools/commit/f782359a06abcb03363b2ef02580a724341aa495))
* **keycloak:** add keycloak command ([6dc2c59](https://github.com/CleverCloud/clever-tools/commit/6dc2c594cfaaf41c0982cdb75422ba606aaf4356))
* **link:** improve display (texts and colors) ([5896bbd](https://github.com/CleverCloud/clever-tools/commit/5896bbd195c6f9d9c0abbeb3e4f27a5236465c96))
* **make-default:** improve display (texts and colors) ([addcac6](https://github.com/CleverCloud/clever-tools/commit/addcac64b259a92dc2e7b5b68d4b1166e0f4d488))
* **matomo:** add matomo command ([8f3dafd](https://github.com/CleverCloud/clever-tools/commit/8f3dafd992ef79a6956b422f79316b3f5ef66cf8))
* **metabase:** add metabase command ([8e29490](https://github.com/CleverCloud/clever-tools/commit/8e29490682637ba8af56e681396de808a888bad5))
* **otoroshi:** add otoroshi command ([439ae13](https://github.com/CleverCloud/clever-tools/commit/439ae135cbb3ca7bde5feadbeffca8b27ba4db6c))
* **restart:** improve display (texts and colors) ([248c47a](https://github.com/CleverCloud/clever-tools/commit/248c47ad45c92e39fe668f33b9af6600593ff3aa))
* **ssh-keys:** add ssh-keys command ([2900328](https://github.com/CleverCloud/clever-tools/commit/29003284fcfe34dc27de02335e642e3104bc5f78))
* **stop:** improve display (texts and colors) ([48fa89f](https://github.com/CleverCloud/clever-tools/commit/48fa89f92ed181424146a19f35846907af0f927a))
* **tokens:**
  * add "state" in tokens list ([0ec7cc0](https://github.com/CleverCloud/clever-tools/commit/0ec7cc087ec99852c4bfda6f0557b227ee8e811d))
  * handle users with no password set ([2e6576d](https://github.com/CleverCloud/clever-tools/commit/2e6576de313c90e96e79009e1ee8bc0436258da1))
  * make `clever tokens` available without the feature flag ([9722d5b](https://github.com/CleverCloud/clever-tools/commit/9722d5bff6bd36103535eaef0124d2fcdb979e1f))
* **unlink:** improve display (texts and colors) ([3b27d74](https://github.com/CleverCloud/clever-tools/commit/3b27d74128545df3abefb4b7cd115ad0c7a47675))


### 🐛 Bug Fixes

* apply strict text transformation on apps names for aliases and git remotes ([9b936c9](https://github.com/CleverCloud/clever-tools/commit/9b936c9032e08aa426dc360f89e306030c3ec583))
* **config:**
  * exit with error if --enable-* and --disable-* are used at the same time ([f137732](https://github.com/CleverCloud/clever-tools/commit/f1377328c1fe0e7aea401cdf7d2736c1504e8bb5))
  * exit with error if config name is unknown ([788ac36](https://github.com/CleverCloud/clever-tools/commit/788ac36d3a4505b36739f07a4287b8b4ee298eae))
  * reject non boolean values for some config ([7080825](https://github.com/CleverCloud/clever-tools/commit/708082589510bf27ec2c49e415cf34784b4502a8))
  * remove undocumented behavior for `clever config CONFIG_NAME` ([3c1a19e](https://github.com/CleverCloud/clever-tools/commit/3c1a19ee478131abfd177733bcab128ac4633ec9))
* **delete:**
  * exit with error if app doesn't exist ([7ac000c](https://github.com/CleverCloud/clever-tools/commit/7ac000ca1cdbc4d1dfed094958eea9feb8e5b286))
  * remove default app from `.clever.json` ([97233db](https://github.com/CleverCloud/clever-tools/commit/97233db1c909c322a5d5636e6548890c7bc94676))
* **unlink:** remove default app from `.clever.json` ([97233db](https://github.com/CleverCloud/clever-tools/commit/97233db1c909c322a5d5636e6548890c7bc94676))

## [3.12.0](https://github.com/CleverCloud/clever-tools/compare/3.11.0...3.12.0) (2025-03-06)


### 🚀 Features

* **database:** stream backup download ([80940a3](https://github.com/CleverCloud/clever-tools/commit/80940a37d193a2922cd72383f6d7432b057b00d1))
* display a proper message for any 401 from the API ([379c866](https://github.com/CleverCloud/clever-tools/commit/379c8667c2c4b74e2e0edbec547f2ff0b3657e97))
* **docker:** add curl and jq binaries ([3b71f0e](https://github.com/CleverCloud/clever-tools/commit/3b71f0e83dde74621463494a1eaade29fc7e35a5))
* **ng:** introduce ng command ([687042b](https://github.com/CleverCloud/clever-tools/commit/687042bef5a27d50fcd9060cf1a68b9c61dee05b))
* **tokens:** add `clever tokens` command to manage API tokens ([7044860](https://github.com/CleverCloud/clever-tools/commit/7044860ee24946d044d0fbc188ee407577c3fda4))


### 🐛 Bug Fixes

* **domains/overview:** handle 403 errors ([cdd6bac](https://github.com/CleverCloud/clever-tools/commit/cdd6bacc26293c4b023ac5f476b0b2b3fcf3f005)), closes [#881](https://github.com/CleverCloud/clever-tools/issues/881)
* **link:** ignore org ID when using an app ID ([d2301ff](https://github.com/CleverCloud/clever-tools/commit/d2301ff74402491a30b901da8418aaac03f2947e))

## [3.11.0](https://github.com/CleverCloud/clever-tools/compare/3.10.1...3.11.0) (2024-12-18)


### 🚀 Features

* **features:** introduce `features` command ([5c370b3](https://github.com/CleverCloud/clever-tools/commit/5c370b3bdb0ad99509004491f9360f20c0a36632))
* **kv:** introduce `kv` command ([70f8aba](https://github.com/CleverCloud/clever-tools/commit/70f8abafb4539c9587335ced87d5c414a012159e))
* **profile:** open in the Console ([4ee9730](https://github.com/CleverCloud/clever-tools/commit/4ee97300db24de8d4c93acb79f2f92ef9066f5e2))


### 🐛 Bug Fixes

* **config:** directory creation on write ([05b97d6](https://github.com/CleverCloud/clever-tools/commit/05b97d6f9198c74e3c21ea9a632d52ff884e9799))
* **rollup:** prevent build failure on MacOS ([8a6871f](https://github.com/CleverCloud/clever-tools/commit/8a6871ff4738f2442aa9f4c880a9a61abc7e78c9)), closes [#864](https://github.com/CleverCloud/clever-tools/issues/864)

## [3.10.1](https://github.com/CleverCloud/clever-tools/compare/3.10.0...3.10.1) (2024-11-29)


### 🐛 Bug Fixes

* **addon:** better handle options parsing ([7005bbf](https://github.com/CleverCloud/clever-tools/commit/7005bbf4a12bd31c0b1949418f35f2476d032240)), closes [#856](https://github.com/CleverCloud/clever-tools/issues/856)

## [3.10.0](https://github.com/CleverCloud/clever-tools/compare/3.9.0...3.10.0) (2024-11-27)


### 🚀 Features

* **addon:** elastic plugins option support ([2ec8651](https://github.com/CleverCloud/clever-tools/commit/2ec865153b602b8fdcbb1304d4ca171e5acd2341))


### 🐛 Bug Fixes

* **domain:** add missing spacing within diag report ([7b0c739](https://github.com/CleverCloud/clever-tools/commit/7b0c739617ca13f62fcca2ca4c71d9beb48433b3))
* **domains/overview:** handle wildcard domains properly ([5d503fe](https://github.com/CleverCloud/clever-tools/commit/5d503feccd7f251b7940473809afc8b779e06ace)), closes [#847](https://github.com/CleverCloud/clever-tools/issues/847)

## [3.9.0](https://github.com/CleverCloud/clever-tools/compare/3.8.3...3.9.0) (2024-10-23)


### 🚀 Features

* **addon:** add Keycloak temporary password instructions ([cc66497](https://github.com/CleverCloud/clever-tools/commit/cc664977ba565c267bf0c37bc761a12b654784cb))
* **addon:** add URL to use/manage add-on at creation ([36226c5](https://github.com/CleverCloud/clever-tools/commit/36226c566e2b7468f38297f57a80c198e90c1f9c))
* **addon:** enable string value for option keys ([9f36289](https://github.com/CleverCloud/clever-tools/commit/9f36289f49389aafb7fe4d01920bcef7c81a0519))
* **domain:** init `diag` command ([d0ce64c](https://github.com/CleverCloud/clever-tools/commit/d0ce64cbbd8ebfefff9560712e2fd4366978c31b))
* **domain:** init `overview` command ([32e4294](https://github.com/CleverCloud/clever-tools/commit/32e4294855e306fe3e139b4590ad366d3807801a))
* **profile**: add token expiry to clever profile ([8b6be6e](https://github.com/CleverCloud/clever-tools/commit/8b6be6e6d05af7e679f35598268cc7ba888eee37))


### 🐛 Bug Fixes

* **addon:** update Beta providers list ([83fd0b9](https://github.com/CleverCloud/clever-tools/commit/83fd0b91456d7da42147578808704854ecf91762))
* display stacktraces in verbose mode (again) ([a5f46d6](https://github.com/CleverCloud/clever-tools/commit/a5f46d6b519147e34dd0d78db42b2c804ac6d4a1))

## [3.8.3](https://github.com/CleverCloud/clever-tools/compare/3.8.2...3.8.3) (2024-09-11)


### 🐛 Bug Fixes

* addon delete without org parameter ([24cfd5a](https://github.com/CleverCloud/clever-tools/commit/24cfd5ae8826c71107d7b381d40a77d3511c8c85)), closes [#811](https://github.com/CleverCloud/clever-tools/issues/811)
* **dependencies:** remove `text-table` from `devDependencies` ([bf020bf](https://github.com/CleverCloud/clever-tools/commit/bf020bf3b7666376d37973bd32999231e4d094df)), closes [#819](https://github.com/CleverCloud/clever-tools/issues/819)
* **update-notifier:** change the docs URL within the update message ([1803dce](https://github.com/CleverCloud/clever-tools/commit/1803dce27d756833d30ce01674eccf73457b9570))
* **update-notifier:** set `isGlobal` to `true` ([1987408](https://github.com/CleverCloud/clever-tools/commit/198740805450c3e5399db88be5c545e6136c1afd)), closes [#812](https://github.com/CleverCloud/clever-tools/issues/812)

## [3.8.2](https://github.com/CleverCloud/clever-tools/compare/3.8.1...3.8.2) (2024-08-22)


### 🐛 Bug Fixes

* **drain:** default index-prefix for elasticsearch drain should be null ([d38d0ae](https://github.com/CleverCloud/clever-tools/commit/d38d0aeadfe67d3548550eba14d4debc3029e73d))

## [3.8.1](https://github.com/CleverCloud/clever-tools/compare/3.8.0...3.8.1) (2024-07-02)


### 🐛 Bug Fixes

* **addon:** status of Keycloak ([fe64a91](https://github.com/CleverCloud/clever-tools/commit/fe64a911e8055a2e544de2fd313592026330c1c8))
* **drain:** remove double --addon option ([b978024](https://github.com/CleverCloud/clever-tools/commit/b97802450d6ea8f8934346463c7a19bb9048c407)), closes [#786](https://github.com/CleverCloud/clever-tools/issues/786)

## [3.8.0](https://github.com/CleverCloud/clever-tools/compare/3.7.0...3.8.0) (2024-07-01)


### 🚀 Features

* **accesslogs:** support --app argument ([d774a74](https://github.com/CleverCloud/clever-tools/commit/d774a749424dd7aaaa6be825749f4df2f3cf4857))
* **accesslogs:** use API v4 and disable add-on support for now ([619095d](https://github.com/CleverCloud/clever-tools/commit/619095d99b10ce710e197fba31b72fcf14e3f71e))
* **activity:** add `--format json|json-stream|human` option ([da23737](https://github.com/CleverCloud/clever-tools/commit/da23737a3ec40b1fd157f8dab6a2783ccb61383a)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **activity:** support --app argument ([9431f31](https://github.com/CleverCloud/clever-tools/commit/9431f31bb8fea2c4d1ad2542051d357fcf170ea3))
* add a --no-color global option ([90a4e10](https://github.com/CleverCloud/clever-tools/commit/90a4e107185b23e6761e8e64b902cb79c5c445c0)), closes [#631](https://github.com/CleverCloud/clever-tools/issues/631)
* **addon providers show:** add `--format json|human` option ([23bfac6](https://github.com/CleverCloud/clever-tools/commit/23bfac60400f05b277fd2392e50c39bd439580e8)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **addon providers:** add `--format json|human` option ([9b806a1](https://github.com/CleverCloud/clever-tools/commit/9b806a142f7f0e7b304daee7f56b2c736f8556a5)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **applications:** add list subcommand to list all applications ([f654588](https://github.com/CleverCloud/clever-tools/commit/f6545889d98a585510516a7ee56b7c41dad6466d))
* **cancel-deploy:** support --app argument ([4e9d859](https://github.com/CleverCloud/clever-tools/commit/4e9d859f61395ca74a1aaf53773af3c59515dbac))
* **config:** support --app argument ([2614111](https://github.com/CleverCloud/clever-tools/commit/2614111316480ba62fe4c1f3b55d181f1e0b91e8))
* **console:** open the Console even if no app is linked ([111fc51](https://github.com/CleverCloud/clever-tools/commit/111fc519a76f4bf3e69455c2a4cd196818905c50))
* **console:** support --app argument ([7253799](https://github.com/CleverCloud/clever-tools/commit/725379950492c1b3610aee47c340125dcc7a9ae5))
* **delete:** support --app argument ([7b4d6da](https://github.com/CleverCloud/clever-tools/commit/7b4d6da73d83d5e1fadc39e9f48de9a69703f2e0))
* **deploy,restart:** handle exit-on option to end deployment logs ([f2e1981](https://github.com/CleverCloud/clever-tools/commit/f2e1981fe09f09de9ee68e41ec02199e6823e76d))
* **diag:** add `--format json|human` option ([922515e](https://github.com/CleverCloud/clever-tools/commit/922515e472aa85d1f1e27126c8c25282a406fa55)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **domain:** support --app argument ([19d3f8e](https://github.com/CleverCloud/clever-tools/commit/19d3f8e8362effb7547943d4792bc817b5502f77))
* **drain:** add `--format json|human` option ([e0f70c2](https://github.com/CleverCloud/clever-tools/commit/e0f70c2559d5f54599ff5ad2fb8fd0ece6e7d9fa)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **drain:** support --app argument ([a45f0bd](https://github.com/CleverCloud/clever-tools/commit/a45f0bdbd975069fad5326926aff51cf29dd848b))
* **env:** add `--format json|shell|human` option ([fcb25ff](https://github.com/CleverCloud/clever-tools/commit/fcb25ff0afd0eb32316561457f5b48d3aa09b2df)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **env:** support --app argument ([8b02f0b](https://github.com/CleverCloud/clever-tools/commit/8b02f0b9f4206e1a823a148fdcb327842dbd52b7))
* **logs:** support --app argument ([4cb62bf](https://github.com/CleverCloud/clever-tools/commit/4cb62bf42b19a8eab0aceba1b0bb4d4364d6be38))
* **notify-email:** add `--format json|human` option ([6cc4e16](https://github.com/CleverCloud/clever-tools/commit/6cc4e165413afdb0f8f8810f6057748866d8fade)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **open:** support --app argument ([3121d0d](https://github.com/CleverCloud/clever-tools/commit/3121d0da5696d3d886608f4eae370af806fe74a3))
* **profile:** add `--format json|human` option ([2ce27f2](https://github.com/CleverCloud/clever-tools/commit/2ce27f2e988de3ca99b630af4ae265e727f3b2b0)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **published-config:** add `--format json|shell|human` option ([8dd42c9](https://github.com/CleverCloud/clever-tools/commit/8dd42c98a15d3f7accfd194ee659badab8258325)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **published-config:** support --app argument ([7f68430](https://github.com/CleverCloud/clever-tools/commit/7f684305449655ade6563eadbb199dc524d797d9))
* **restart:** support --app argument ([1ac6074](https://github.com/CleverCloud/clever-tools/commit/1ac6074b305a9ecb1a10945fe3fdcc615f209ceb))
* **scale:** support --app argument ([5e89327](https://github.com/CleverCloud/clever-tools/commit/5e893272b0fc3d3a6211ab8c287cff14f51127dd))
* **service:** add `--format json|human` option ([0f23885](https://github.com/CleverCloud/clever-tools/commit/0f238856d72a9355a329d742f310acf9707c8166)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **service:** support --app argument ([0f02f78](https://github.com/CleverCloud/clever-tools/commit/0f02f78c3aaa964decf5cd865ef1a90f4761363e))
* **ssh:** support --app argument ([c1ef739](https://github.com/CleverCloud/clever-tools/commit/c1ef739d5dd9fa4717b0ac1b782f668c3d72a81f))
* **status:** add `--format json|human` option ([d929587](https://github.com/CleverCloud/clever-tools/commit/d9295871c970c0a6ded1b5c54627882ea7df6aac)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **status:** support --app argument ([62428c9](https://github.com/CleverCloud/clever-tools/commit/62428c92e176fa282c608274a0ab6e54d0a5c59e))
* **stop:** support --app argument ([7d27b0b](https://github.com/CleverCloud/clever-tools/commit/7d27b0b8debaace136d7bf7679de5861e65683cc))
* **tcp-redirs list-namespaces:** add `--format json|human` option ([02e9a9d](https://github.com/CleverCloud/clever-tools/commit/02e9a9d09c99fad1bc5c63e9f02f9d38f70f61f6)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **tcp-redirs:** add `--format json|human` option ([8d14c6e](https://github.com/CleverCloud/clever-tools/commit/8d14c6e5ebb38719ceec55d45e14c1ef01d08d7b)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)
* **tcp-redirs:** support --app argument ([dd0219c](https://github.com/CleverCloud/clever-tools/commit/dd0219c4debac88fa12330bf1f79976010d0d0ac))
* **webhooks:** add `--format json|human` option ([4f0f9ae](https://github.com/CleverCloud/clever-tools/commit/4f0f9aee164feaea9504afff3719aefb8e32ea7f)), closes [#589](https://github.com/CleverCloud/clever-tools/issues/589)


### 🐛 Bug Fixes

* **addon:** add missing `--format FORMAT` option ([cbe6fef](https://github.com/CleverCloud/clever-tools/commit/cbe6fef57a4458af404bbac76d39185433f37a3f))
* **drain:** wrong link between command option and its processing ([fb2bae0](https://github.com/CleverCloud/clever-tools/commit/fb2bae07fb861270fdb99b75b0e2b763d2324176))
* remove automatic colors when console.error and console.warn are used ([f630c19](https://github.com/CleverCloud/clever-tools/commit/f630c196b259104727cc9024c43f3dee492c6d74)), closes [#768](https://github.com/CleverCloud/clever-tools/issues/768)
* rework --no-update-notifier global option behavior ([0acab8b](https://github.com/CleverCloud/clever-tools/commit/0acab8bebcffb18aa14832c858a6f8abf2fe598e)), closes [#649](https://github.com/CleverCloud/clever-tools/issues/649)

## [3.7.0](https://github.com/CleverCloud/clever-tools/compare/3.6.1...3.7.0) (2024-06-11)


### 🚀 Features

* **activity:** add deployment id ([094ce7c](https://github.com/CleverCloud/clever-tools/commit/094ce7c93518d31884eaa0f4953c41bd8f944a8e)), closes [#430](https://github.com/CleverCloud/clever-tools/issues/430) [#193](https://github.com/CleverCloud/clever-tools/issues/193)
* **activity:** shorten commit id ([a977360](https://github.com/CleverCloud/clever-tools/commit/a977360d34850d2a1280b5bab84f9c032455d03b))
* **addon create:** choose the cheapest plan by default ([87376f8](https://github.com/CleverCloud/clever-tools/commit/87376f8ac3c03cdf01082e13bfbe8c637d951d2d)), closes [#653](https://github.com/CleverCloud/clever-tools/issues/653)
* **addon:** list available addon providers when invalid provider is specified ([e7684fe](https://github.com/CleverCloud/clever-tools/commit/e7684fe6817780f726318d1d0fdbedec01c448c5))


### 🐛 Bug Fixes

* **activity:** fix activity list refresh when `--follow` options is enabled ([04e0133](https://github.com/CleverCloud/clever-tools/commit/04e0133cdabadeed70e4494d73fcbc52fee7aea8))
* fix clever curl in packaged and node version ([0ef585f](https://github.com/CleverCloud/clever-tools/commit/0ef585f949553f4d884362a48b7691b1289887a1))

## [3.6.1](https://github.com/CleverCloud/clever-tools/compare/3.6.0...3.6.1) (2024-04-18)


### 🐛 Bug Fixes

* **build:** fix npm package ([df30809](https://github.com/CleverCloud/clever-tools/commit/df308095e9e3af7dc78ecb1f4a2bffbeffbe9a38)), closes [#729](https://github.com/CleverCloud/clever-tools/issues/729)

## [3.6.0](https://github.com/CleverCloud/clever-tools/compare/3.5.2...3.6.0) (2024-04-16)


### 🚀 Features

* **logs:** support SD-PARAM RFC5424 for UDP and TCP drains ([38407ad](https://github.com/CleverCloud/clever-tools/commit/38407adff14c5d49581181b37afadb9b8e41ea24))


### 🐛 Bug Fixes

* **addon:** add TLS param to Materia KV connect info ([dcd01c1](https://github.com/CleverCloud/clever-tools/commit/dcd01c1ab2b0eb93a9ec9063d21f393216d95b4c))
* **addon:** allow json format in new list subcommand ([cec0e85](https://github.com/CleverCloud/clever-tools/commit/cec0e8567286e1b56459fbc5e53da91b8ad7765b))
* **logs:** add details about configuration for specific drains ([55054d4](https://github.com/CleverCloud/clever-tools/commit/55054d430c4b2bcec73cbfbd20fe9e63706c82fe))

## [3.5.2](https://github.com/CleverCloud/clever-tools/compare/3.5.1...3.5.2) (2024-04-11)


### 🐛 Bug Fixes

* **curl:** fix clever curl command when used with the auto packaged binary version ([7197f29](https://github.com/CleverCloud/clever-tools/commit/7197f2967ea298672600ed6080f43b6d5e04adf7)), closes [#713](https://github.com/CleverCloud/clever-tools/issues/713)

## [3.5.1](https://github.com/CleverCloud/clever-tools/compare/3.5.0...3.5.1) (2024-04-10)


### 🐛 Bug Fixes

* **build:** fix PKGBUILD template for arch/AUR build ([71d37f0](https://github.com/CleverCloud/clever-tools/commit/71d37f04c50fe592dc8a8ed9e74d8553404faa67)), closes [#708](https://github.com/CleverCloud/clever-tools/issues/708)

## [3.5.0](https://github.com/CleverCloud/clever-tools/compare/3.4.0...3.5.0) (2024-04-08)


### 🚀 Features

* **addon:** enable Materia KV ([341a3fa](https://github.com/CleverCloud/clever-tools/commit/341a3fa9b4d74d422750b6755c59dadeb5a584b1))
* **addon:** support JSON format when plotting an add-on list ([d01b3e0](https://github.com/CleverCloud/clever-tools/commit/d01b3e01db9097dad2e77347525a273732c7ffe9))
* **backups:** support JSON format when plotting a backup list ([c51c028](https://github.com/CleverCloud/clever-tools/commit/c51c028b8d25fd25d2bac91e408c63ae3acdfea9))
* **create:** add the ability to create an app as a task ([c217772](https://github.com/CleverCloud/clever-tools/commit/c217772638035cab0c6f26a75c250759ab5d0cdc))
* **curl:** add a clever curl help message ([520d04b](https://github.com/CleverCloud/clever-tools/commit/520d04b08d34acfcb924c81a12fc79b8192b87d0))
* **curl:** list the command in clever help ([b6e18d2](https://github.com/CleverCloud/clever-tools/commit/b6e18d2ec27c372cd34cffd850a29618085c1cf6))
* **database-backups:** rework json backup list ([5cbb381](https://github.com/CleverCloud/clever-tools/commit/5cbb381f11f52ad9f14aa6dca243cb30431f63fb))
* **help:** adjust description for help command ([85b3dec](https://github.com/CleverCloud/clever-tools/commit/85b3decce9ea55cf6b5a21d2eb8a9a8be09da84d))
* **logs:** support duration in since parameters ([a223f3a](https://github.com/CleverCloud/clever-tools/commit/a223f3a77a20c6f062e8003a9548072aff0c657f))
* **logs:** support indexPrefix customization for ElasticSearch log drain ([2dc0bd6](https://github.com/CleverCloud/clever-tools/commit/2dc0bd655b2b49b32bd749d5bf20b22841448446))
* **parsers:** add duration parser ([62d6089](https://github.com/CleverCloud/clever-tools/commit/62d60893dc6214567869b31a54e208656661b634))
* **status:** show instance lifetime (TASK/REGULAR) in status ([5c67aa7](https://github.com/CleverCloud/clever-tools/commit/5c67aa76fe59ac4c242918a83d647eb038ce2fc3))


### 🐛 Bug Fixes

* **logs:** allow real ID for addons with `clever logs` ([b50ae3e](https://github.com/CleverCloud/clever-tools/commit/b50ae3ed8344b99d8f4837700ab6dc440179446f)), closes [#710](https://github.com/CleverCloud/clever-tools/issues/710)
* **logs:** fix logs for addon (when no linked apps) ([8c6d6f1](https://github.com/CleverCloud/clever-tools/commit/8c6d6f1ddc3d9f2c0d8f0bdab2bde9310f3f5f04)), closes [#644](https://github.com/CleverCloud/clever-tools/issues/644)
* **restart:** quieter mode ([e507113](https://github.com/CleverCloud/clever-tools/commit/e507113675de50c4a7e751add270deac8c260f6e))

## [3.4.0](https://github.com/CleverCloud/clever-tools/compare/3.3.0...3.4.0) (2024-02-16)


### 🚀 Features

* **addon-create:** add support for JSON format (-F json) ([334cec5](https://github.com/CleverCloud/clever-tools/commit/334cec56a43e0e511a4eaae17350a6caea912576))
* **create:** add support for JSON format (-F json) ([1f7842a](https://github.com/CleverCloud/clever-tools/commit/1f7842a3a9d0e4f8b1d235f13fd6c5dc06dc0fc0))
* **create:** display name once app (or add-on) is created ([1a3eb9e](https://github.com/CleverCloud/clever-tools/commit/1a3eb9ea9acf44aebc431b617cbf7d522b27d880))
* **create:** make app name optional (use current directory name if not specified) ([0a20393](https://github.com/CleverCloud/clever-tools/commit/0a2039302f8c237616e0ba48de97a2b1de89ec88))
* **deploy:** support tag option ([52ea270](https://github.com/CleverCloud/clever-tools/commit/52ea270b5148d29b5c52d01321541b2227437f0a))
* **logs:** support "json" and "json-stream" formats (for apps only) ([a909959](https://github.com/CleverCloud/clever-tools/commit/a909959314a3d5465d040304b2ee0036b35cde28))


### 🐛 Bug Fixes

* **docker:** inject Docker hub credentials to actions ([e5e546e](https://github.com/CleverCloud/clever-tools/commit/e5e546e88d5ff5f93de1384615619b883ea278bc))

## [3.3.0](https://github.com/CleverCloud/clever-tools/compare/3.2.0...3.3.0) (2024-02-15)


### 🚀 Features

* add new Gravelines HDS region to autocomplete ([fbebd40](https://github.com/CleverCloud/clever-tools/commit/fbebd406f674bbebc1e9e88a84f2e8270e6b0f7a))


### 🐛 Bug Fixes

* **logs:** show addon logs when addonId is provided ([6fb99d5](https://github.com/CleverCloud/clever-tools/commit/6fb99d591c0832e0cfb556f208ae479932b8d5af))

## [3.2.0](https://github.com/CleverCloud/clever-tools/compare/3.1.0...3.2.0) (2024-02-07)


### 🚀 Features

* **logs:** enable auto retry on network failures ([ccab160](https://github.com/CleverCloud/clever-tools/commit/ccab160f61778ce49f9a364d5207e1d48f51d923))


### 🐛 Bug Fixes

* **api:** improve error message with `EAI_AGAIN` and `ECONNRESET` ([b134213](https://github.com/CleverCloud/clever-tools/commit/b134213f30d46dd7f5690a38425deb4fd752148c))
* delete beta/Jenkins mentions in README.md ([cb32b3b](https://github.com/CleverCloud/clever-tools/commit/cb32b3b0cdaecac5d6198f295eef7c350161ac03))
* **logs:** improve error message with `EAI_AGAIN` and `ECONNRESET` ([fada067](https://github.com/CleverCloud/clever-tools/commit/fada06771369173e579f5fd3a708ff3cef40c95f))
* **logs:** improve open and error debug message ([28dd996](https://github.com/CleverCloud/clever-tools/commit/28dd9968bec8de9545c6b940be732d3f8f87a8f9))
* **logs:** increase connection timeout ([a4ec4b9](https://github.com/CleverCloud/clever-tools/commit/a4ec4b90b5d3938e27679edeb7d375281def3776))
* **logs:** only print SSE errors as debug when verbose mode is enabled ([3ea21c6](https://github.com/CleverCloud/clever-tools/commit/3ea21c6a4ff75db8df5f8177bba10ef17c2962e0))

## [3.1.0](https://github.com/CleverCloud/clever-tools/compare/3.0.2...3.1.0) (2024-01-25)


### 🚀 Features

* **applications:** display git+ssh deployment URL ([8c702ce](https://github.com/CleverCloud/clever-tools/commit/8c702ce94c6d4f018bc1b819cee6a0ed7486b050)), closes [#619](https://github.com/CleverCloud/clever-tools/issues/619)
* **deploy:** add same-commit-policy option ([76ff6a2](https://github.com/CleverCloud/clever-tools/commit/76ff6a2fd183ee2ba0cb30dce6d07d3ae3e515cc))
* **deploy:** log application and owner details ([e5929ae](https://github.com/CleverCloud/clever-tools/commit/e5929aee0f015337fc2664224772d2a0a0301d39))
* update runtimes list in autocomplete ([f02f50f](https://github.com/CleverCloud/clever-tools/commit/f02f50f4ea1d887b4bd7ccafc36e72077ff0ab13))
* update zones list in autocomplete ([3b18adb](https://github.com/CleverCloud/clever-tools/commit/3b18adbdda2c69ac1f6d5bf77604849f5d4033d0))


### 🐛 Bug Fixes

* add an alias/name check during app create ([4a5201a](https://github.com/CleverCloud/clever-tools/commit/4a5201aca2ee3225a9b086212bd28a2295089126)), closes [#656](https://github.com/CleverCloud/clever-tools/issues/656)
* **addon:** fix a typo ([8ece4cd](https://github.com/CleverCloud/clever-tools/commit/8ece4cd56946ada1f2b6bc6f091f103b3fce1c33))
* **domain:** use response object to access status ([18fba08](https://github.com/CleverCloud/clever-tools/commit/18fba08665ce3e133d68c06db26580d2cc43d7c2))
* pass an HTTP agent with long timeout to isomorphic-git ([1bfbf40](https://github.com/CleverCloud/clever-tools/commit/1bfbf40d388cc78c9b987d3717ecd8b4e1bfe803)), closes [#640](https://github.com/CleverCloud/clever-tools/issues/640)

## 3.0.2 (2023-11-01)

* chore: update @clevercloud/client to 8.0.2 (fix Node.js < 18.16 abort bug)

## 3.0.1 (2023-10-19)

* Move from Node.js v18.5.0 to v18.15.0

## 3.0.0 (2023-10-19)

### ⚠ BREAKING CHANGES

* Move from Node.js v12.22.8 to v18.5.0

### Features

* add config file and auth source to `clever diag`
* add shell to `clever diag`
* improve `clever diag`, display (color and details) for oAuth token and user ID
* `clever deploy`: use new logs API (faster, longer, order)
* `clever restart`: use new logs API (faster, longer, order)
* `clever logs`: use new logs API (faster, longer, order), only for applications for now

## 2.11.0 (2023-07-25)

* skip preorder step on addon creation
* add `clever addon env` command
* improve implicit ID params (owner and add-on ID / real ID) for `clever database`

## 2.10.1 (2023-02-20)

* `clever database` command
  * Improve output when trying
* `clever database backups` command
  * Improve output when there are no backups yet
  * Fix command with personal orga
  * Improve example for `database-id` option

## 2.10.0 (2023-02-16)

* add `clever database backups DATABASE-ID` command to list backups of a database
* add `clever database backups download DATABASE-ID BACKUP-IP` command to download a backup
* add `clever curl` so we can prefix any `curl` command with `clever` and benefit from the local oAuth v1 auth

## 2.10.0-beta.2 (2022-09-13)

* NetworkGroups fix wrong function call.

## 2.10.0-beta.0 (2022-09-06)

* Add NetworkGroups commands `clever ng --help`

## 2.9.1 (2022-02-28)

* Upgrade opn to open

## 2.9.0 (2022-01-12)

* Add NewRelic support in `clever drains`

## 2.8.1 (2022-01-10)

* Fix `colors` to `1.4.0`

## 2.8.0 (2021-02-09)

* Add options support for `clever addon create` (options like encryption-at-rest)
* Display available versions in `clever addon providers show <provider>`
* Display available options in `clever addon providers show <provider>`
* Fix `clever deploy` which was displaying logs from runtime instances
* Fix `clever accesslogs` so it doesn't fail when source object is undefined
* Prevent race conditions on parallel CI configs with `clever deploy` and git add remote
* Format `.clever.json` (Mickael Chanrion)

## 2.7.2 (2020-10-09)

* addon: fix create relying on default region

## 2.7.1 (2020-08-21)

* Fix linux-release-info usage in `clever diag`

## 2.7.0 (2020-08-20)

* Improve `clever deploy` perfs in several cases (partial push, force push...)
  * NOTE: Pushing a brand new repo is still slow in some situations
* Add commands for favourite domains (Julien Tanguy)
  * `clever domain` now displays a star prefix `*` before the favourite domain in the list
  * `clever domain favourite` just displays the favourite domain (no prefix)
  * `clever domain favourite set example.com` sets the favourite domain to `example.com`
  * `clever domain favourite unset` unsets the favourite domain for this app
* Add a message while waiting for deploy to start `clever deploy` and `clever restart`
* Add shallow detection with appropriate error message for `clever deploy`
* Fix `clever status` typo in output (Clément Delafargue)
* Fix `clever env` error message when JSON input is incorrect (Jean Baptiste Noblot)
* Update dependencies

This is the one with the latest isomorphic-git!!!

## 2.6.1 (2020-05-29)

* Fix `clever restart` default cache behaviour and option `--without-cache`
* Fix `clever config` docs wording (Clément Delafargue)

## 2.6.0 (2020-05-28)

* Add `--addon` option for all `clever drain` commands

## 2.5.0 (2020-05-26)

* Add `clever config` command to configure application options
  * Existing supported options: `name`, `description`, `zero-downtime`, `sticky-sessions` and `cancel-on-push`
  * New supported option: `force-https`
* Add `--follow` to `clever deploy` and `clever restart` so you can continue to follow logs after the deployment is finished
* Fix #318 where `clever deploy` and `clever restart` would sometimes never exit
   * We changed the way we detect when a deployment is finished
* Fix #304 where `clever logs` would run endlessly even when using `--before/--until`

### Internals

* We completely removed our dependency to Bacon.js, goodbye old friend 😘
* `@clevercloud/client` was updated to `6.0.0` so we can use the new event based API for logs and events

## 2.4.0 (2020-04-16)

* Add `--json` option to `clever env import` and `clever published-config import` (Clément Delafargue)

## 2.3.0 (2020-03-30)

* Add `clever tcp-redirs` command to configure TCP redirections

## 2.2.3 (2020-03-30)

- Fix `link` when app ID is not in personal space

## 2.2.2 (2020-03-28)

- Fix `login` and `logout` commands, update mkdirp usage (new version returns a promise)

## 2.2.1 (2020-03-27)

### For users

- Fix drain type autocomplete
- Always save `org_id` in `.clever.json` with `clever link`
- Add on API calls when `CLEVER_VERBOSE` is enabled

### Internals

We did a bit refactor in the codebase, less bacon, more promises and no more legacy clever-client!!

- Remove Bacon from `Interact.confirm()`
- Update @clevercloud/client to 5.0.1 (with fixed/improved function names)
- Add `getAppDetails()` in app_configuration
- Cleanup in models/addon
- Cleanup in models/application
- Cleanup in models/organisation
- Refactor `clever addon` (less Bacon, more promise)
- Refactor `clever applications` (less Bacon, more promise)
- Refactor `clever cancel-deploy` (less Bacon, more promise)
- Refactor `clever console` (less Bacon, more promise)
- Refactor `clever create` (less Bacon, more promise)
- Refactor `clever delete` (less Bacon, more promise)
- Refactor `clever deploy` and `clever restart` (less Bacon, more promise)
- Refactor `clever domain` (less Bacon, more promise)
- Refactor `clever link` (less Bacon, more promise)
- Refactor `clever logs` (less Bacon, more promise)
- Refactor `clever service` (less Bacon, more promise)
- Refactor `clever ssh` (less Bacon, more promise)
- Refactor `clever stop` (less Bacon, more promise)
- Refactor `clever unlink` (less Bacon, more promise)
- Refactor `make-default` command (less Bacon, more promise)
- Remove legacy clever-client usage with API client injection
- Remove unused `getAppData()` from app_configuration
- Use `getAppDetails()` in `clever accesslogs`
- Use `getAppDetails()` in `clever activity`
- Use `getAppDetails()` in `clever drain`
- Use `getAppDetails()` in `clever env`
- Use `getAppDetails()` in `clever open`
- Use `getAppDetails()` in `clever published-config`
- Use `getAppDetails()` in `clever scale`
- Use `getAppDetails()` in `clever status`
- Use `getAppDetails()` in notification model

## 2.2.0 (2020-03-26)

* Alias `after/before` to `since/until` in commands `logs` and `accesslogs`
* Fix `clever accesslogs` with `--before` and/or `--after` params

## 2.1.1 (2020-03-24)

* Fix `clever scale --build-flavor`

## 2.1.0 (2020-03-20)

* Add `clever accesslogs` command to get history and contiuous access logs for apps and add-ons (fix #360)
* Improve `clever notify-email` options handling and help
* Warn about node version if there is an error
* Enable small image for release via docker image

## 2.0.0 (2020-03-06)

* Enable node engines >=12 (fix #358)
* Add elixir in autocomplete (fix #359)
* Add new `clever env import-vars FOO,BAR,BAZ` command
* Handle error when the .git folder is not found (fix #357) (Sacramentix)

### ⚠️ BREAKING CHANGES

* Update @clevercloud/client to 3.0.0 (fix env-var parsing/serialization)

Be careful if you use `clever env import` with `2.0.0` with a file that was generated with an older version.

Please read [PR 18](https://github.com/CleverCloud/clever-client.js/pull/18) for more details.

## 1.6.3 (2020-03-03)

- Fix git commit display before a `clever restart` (for new empty repos)
- Fix issue when config dir does not exist
- Fix error handling (like ECONNRESET) via `@clevercloud/client@2.3.1`
- Fix some connection errors via `@clevercloud/client@2.3.1`

## 1.6.2 (2019-10-03)

- Fix git commit diplay just before a `clever deploy` (for new empty repos)

## 1.6.1 (2019-09-30)

- Fix: Look for `.git` recursively so you can `clever deploy` from subdir

## 1.6.0 (2019-09-27)

- Improve error stack in verbose mode
- Use same color display for commits in `clever restart` and `clever deploy`
- Add details about commits on `clever deploy`
- Make `clever open` default to https://fqdn
- Add `clever diag` command to get various infos to help support
- Add user id in `clever profile`

## 1.5.1 => 1.5.2

- Moving our releases to another cellar

## 1.5.0 (2019-09-02)

See previous beta releases

## 1.5.0-beta.15 (2019-08-30)

- Add `--build-flavor` to `clever scale` (Clément Delafargue)
- Add dedicated build details to `clever status`

## 1.5.0-beta.14 (2019-08-29)

* Replace superagent bintray upload with vanilla node
* Add 2XL and 3XL flavors

## 1.5.0-beta.9 => 1.5.0-beta.13

These release were only created for some tests on our CI pipeline.

## 1.5.0-beta.8 (2019-08-28)

- Rollback open module to opn (waiting for bugfix)
- Update @clevercloud/client (fix SSE)

## 1.5.0-beta.7 (2019-08-23)

- Use new @clevercloud/client auto-retry streams (logs & events)
- Fix "opn" module renamed to "open"
- Fix split error on logger

## 1.5.0-beta.6 (2019-08-02)

- Log error trace in --verbose mode
- Update deps (rename opn => open)
- Fix logs with `clever deploy` (update @clevercloud/client to 2.0.0-beta.1)
- Fix typo "connexion" => "connection" in logs and README

## 1.5.0-beta.5 (2019-08-01)

### For users

- Fix `--verbose` global param
- Docs: Add 'gitter' in webhooks format
- Fix bug with `colors` module in `clever notify-email`
- Improve some error messages in `clever webhooks` and `clever notify-email`
- `--notify` is now required for `clever notify-email`

### Internals

- Remove legacy getAuthorization
- Refactor send-to-api token loading
- Use @clevercloud/client superagent helper instead of request
- Refactor logout into promise mode
- Replace request with superagent
- Use @clevercloud/client prepareEventsWs
- Use new SSE endpoint for logs (#207)
- Use @clevercloud/client directly for GET /logs/{appId}
- Use @clevercloud/client directly in drain
- Use @clevercloud/client directly in notify-email and webhooks
- Rename functions in notify-email and webhooks
- Split notifications into notify-email and webhooks
- Ease testing for preprod with comments in config
- Update @clevercloud/client to 2.0.0-beta.0

## 1.5.0-beta.4 (2019-07-25)

- Fix --add-export option for `clever env`

## 1.5.0-beta.3 (2019-07-24)

- Update to @clevercloud/client@1.0.1 (fix for JSON requests)

## 1.5.0-beta.2 (2019-07-24)

- Rollback isomorphic-git to 0.37.0 (for now)

## 1.5.0-beta.1 (2019-07-24)

- Update @clevercloud/client (env-var util sorts variables now)
- Upgrade node version to 12

## 1.5.0-beta.0 (2019-07-23)

- Use new `@clevercloud/client` to make HTTP requests (via legacy wrapper) everywhere
- Use new `@clevercloud/client` to make HTTP requests (directly) in `env` and `published-config` commands
- Use new parsing/validation from `@clevercloud/client` in `env` and `published-config` commands
  - `clever env import` and `clever published-config import` now report detailed errors
  - `clever env set` and `clever published-config set` now report invalid name errors
  - `clever env import` and `clever published-config import` of multiline variables works!!
- Update deps
  - New `isomorphic-git` should improve `clever deploy` perfs
- Update docs about `clever env import`

## 1.4.2 (2019-05-15)

- Fix wrong auto-scalability setting in `clever status` (mpapillon)
- Fix `clever service link-app` (mpapillon)
- Update dependencies

## 1.4.1 (2019-03-28)

- Improve README.md sections about drains
- Fix errors when using `clever activity` with non TTY stdout (haitlahcen)
- Remove leftover console.log in `clever env import` (Clément Delafargue)

## 1.4.0 (2019-03-19)

- Depreciate datadog tcp drain, and remove creation of them
- Add datadog http drain

## 1.3.0 (2019-01-11)

- Fix endless wait with `clever login` on MacOS (Renan Decamps)
- Fix wrong activity display for WIP
- Always do a process.exit(0) when a command finishes properly
- Limit the number or retries for when a WebSocket connection fails

## 1.2.1 (2018-11-23)

- Fix packaging problems with exherbo, docker and homebrew

## 1.2.0 (2018-11-23)

- Add datadog drain

## 1.1.1 (2018-11-09)

- Rollback isomorphic-git to 0.37.0 (for now)
- Fix `slugify` function used to create alias from names

## 1.1.0 (2018-10-30)

- Fix bad usage of bacon.js in 1.0.2
- Add docker image and publish it at docker hub

## 1.0.2 (2018-10-19)

- Fix wrong name displayed after a login if you were already logged in as someone else

## 1.0.1 (2018-10-18)

- Fix unspecified name display as null in `clever login` and `clever profile`
- Fix open webpages on windows: use `opn` npm package instead of custom code

## 1.0.0 (2018-10-15)

### User features

- Add `clever logout` command to destroy local token/secret (Corentin Grall)
- Add `clever console` command to open the Web console on the project page (Corentin Grall)
- Add `clever version` command
- Simplify login process: users no longer need to copy/paste token and secret
- Display "clever restart --commit ..." hint when a simple restart won't do what the user wants
- Fix drain creation authorization (Sébastian Le Merdy)
- Display `[ERROR]` keyword in red when an error occurs

### CI/CD features

- Implicit login when env vars `CLEVER_TOKEN` and `CLEVER_SECRET` are present
- Exit process with status 1 when an error occurs
- Forward all error logs to stderr

### Technical improvements

- Replace [nodegit](https://github.com/nodegit/nodegit) with [isomorphic-git](https://github.com/isomorphic-git/isomorphic-git)
- Add ESLint config with a big refactoring to go along
- Always use the npm `colors` package in safe mode: no global `String` pollution
- Build, package and publish with a multibranch pipeline project on Jenkins

### Packaging & distribution

- Add a directory in tar.gz and zip archives, the clever binary is in this directory
- Publish `.rpm` and `.deb` packages (Thibaud Lepretre)
- Publish exherbo packages
- Publish chocolatey packages automatically
- Publish npm package, it's back!
- Introduce beta releases: npm, rpm, deb, archlinux, exherbo, chocolatey, homebrew...

## 0.10.1 (2018-01-16)

 - Add `clever env` to display app dependencies environment variables (fixes #165)
 - Add `clever profile` to display infos about current logged in user (name, email 2FA) (fixes #161)
 - Add `-i` option to `clever ssh` to provide identify file (fixes #164)
 - Show commit about to be redeployed (fixes #145)
 - Ignore parent ".clever.json" with `clever create` (fixes #179)
 - Normalize (slugify) alias and git remote names (fixes #166)
 - Fix logger and console (fixes #134)
 - Update to latest nodegit (and fix node version to 8.3.0)
 - Fix libss/openssl install docs (Adrien Duclos)
 - Add MacOS installation docs (Antonio Goncalves)

## 0.9.2 (2017-09-15)

 - Ignore disabled variants and only match on variants
 - Use the variant's default flavor when creating an app

## 0.9.1 (2017-09-14)

 - Fix app creation for java variants (jar, war, …)
 - Use app type default flavor instead of hardcoded "S"

## 0.9.0 (2017-08-18)

 - Provide standalone version
 - Fix premature exit in `clever deploy`
 - Fix connection issues with websocket connections
 - Display addonId upon addon creation (Philippe Charrière)
 - Add `--addon` option to `clever logs` (Alexandre Duval)
 - Logs drain management
 - Allow internal addon ids in `clever addon`
 - Fix autocompletion issue with flag names

## 0.8.3 (2017-05-30)

 - Unlink applications when deleting them (fixes #124)
 - Make `install-clever-completion` work on Mac OS (Cédric Corbière)
 - Allow non-interactive login (fixes #128)
 - Filter logs by deployment in `clever logs`
 - Only display logs for the current deployment in `clever deploy` and `clever restart`
 - Fix hanging in `clever restart` (fixes #130)

## 0.8.2 (2017-03-22)

 - Fix `clever link` for PHP-FTP applications

## 0.8.1 (2017-03-13)

 - Fix `clever login` on windows

## 0.8.0 (2017-03-06)

 - More information when creating not free addons
 - Better error message in `clever deploy` when the application is up to date
 - Use temporary git remotes when necessary (instead of failing)
 - Keyword search in `clever logs`

## 0.7.1 (2017-02-14)

 - Fix `clever ssh --alias` behaviour
 - Fix installation on windows systems

## 0.7.0 (2017-02-07)

 - Fix addon creation in the right organisation
 - Add command to delete an application
 - Handle websocket errors (logs, events)
 - Add command to SSH to an application / instance
 - Sort autocomplete results in instanceTypes
 - Add support for Node 7.x (nodegit dependency bump)
 - Drop support for Node <4

## 0.6.1 (2016-10-24)

 - Support for email notifications
 - Simplify installation (dropped dependency on node-expat)

## 0.6.0 (2016-10-06)

 - Better support for CCAPI error messages
 - Warn users using an out-of-date version
 - Favor using git over HTTPS
 - Support for webhooks

## 0.5.3 (2016-09-23)

 - Add format description for date parameters in `clever logs` (Corentin
   Cailleaud)
 - Fix `clever env import`
 - Fix `clever make-default`

## 0.5.2 (2016-07-27)

 - Fix default domain name choice in `clever open`
 - Allow to choose a specific commit in `clever restart`
 - Allow to restart an application without using cache

## 0.5.1 (2016-07-07)

 - Update readme with `0.5.0` changes
 - Update completion and documentation for new java instances
 - Fix issue with installation on ubuntu machines
 - Fix `clever scale` behaviour

## 0.5.0 (2016-06-24)

 - Node 6 support (Arnaud Lefebvre)
 - More friendly way to specify applications, organisations and addons by name
   instead of ids. The syntax `org_name/app_name` is now deprecated
   (issues #51/#67)
 - Add support for service dependencies with `clever service` and `clever
   published-config` commands (issue #55)
 - Add `--before` and `--after` flags to `clever logs` to fetch logs at a
   specific date/time (issue #49)
 - Let the user create a github-linked application (issue #64)
 - Let the user set a default application (issue #30)
 - `clever addon` commands are now relative to owners, not applications
 - Add `clever open` to open an application in the browser (issue #43)
 - Rename command `list` to `applications` (issue #31)
 - Automatically reconnect websocket when the connection is closed (Arnaud
   Lefebvre)
 - Use mocha to run tests (Arnaud Lefebvre)

## 0.4.0 (2016-01-06)

 - Add `clever restart` command to restart a running application (Clément Delafargue)
 - Add `clever scale` command to edit scalability settinsg (Benjamin Drouard)
 - Forward compatible support for new application creation API (Julien Durillon)
 - Various bug fixes / UX improvements (Clément Delafargue, Marc-Antoine Perennou)

## 0.3.4 (2015-10-15)

 - Support for node v4 (Alexandre Berthaud)
 - Support being called from a directory (Alexandre Berthaud)
 - Clean up autocompletion installation scripts (Marc-Antoine Perennou)
 - Fix environment variables definition

## 0.3.3 (2015-09-28)

 - Fix crash when pushing for the first time
 - Quit at the end of a deployment with the right exit code
 - Display more information when SSH auth fails

## 0.3.2 (2015-09-23)

 - Fix crash when config files were missing
 - More information in clever login

## 0.3.1 (2015-09-23)

 - Fix postinstall script

## 0.3.0 (2015-09-23)

 - Add color to deployment related log lines
 - Rename `log` command to `logs`
 - Return with error or success status at the end of a deployment in `clever deploy -q`
 - Import & export env variables
 - Only deploy if there is new code to push (overridable with `--redeploy`)
 - Allow to force a deployment with `--force` (à la `git push`)
 - List linked applications with `clever list`
 - Rename an addon
 - Easy autocompletion installation

## 0.2.3 (2015-08-25)

 - Autocomplete local branches in `clever deploy`
 - Add `--follow` option to `clever activity`
 - Status information in `clever deploy -q`
 - Addon support

## 0.2.2 (2015-08-12)

 - Display messages when waiting for logs
 - Better error messages when specifying an alias
 - Use provided alias when creating an application

## 0.2.1 (2015-07-28)

Apply bug fixes from dependencies

## 0.2.0 (2015-07-28)

Initial public release
