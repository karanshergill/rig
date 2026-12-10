# R08 · Pi documentation

[Coverage map and status key](../resource-review.md#how-to-read-the-map) · [Review](../resource-review.md) · [Supplied source](https://docs.pi.dev/latest)

**Corpus.** Live /latest snapshot, 2026-12-03: overview and all 42 distinct child URLs in its versioned left navigation (43 articles). Read complete HTML article prose, not page chrome, and independently scanned negotiated source Markdown for ATX headings outside fences. Opening unit replaces the article title and includes introductory prose; each subsequent body heading has its own unit, including grouping headings. Skipped the embedded contents list, copy controls and prev/next links. Raw outline: 629 title/body headings; one contents-list heading intentionally removed. Collection SHA-256 cb898147b38b303e7320eaf2f1dd6df4b9b5b36cc5e955233fcc0daba4e6ceb6 over navigation-order path, newline, UTF-8 Markdown, newline. Did not follow software examples, external provider sites, linked source code or other versions.

**Accounting.** 43 page/section sets; 628 units. Prior missing → documented: 559; prior partial → documented: 24.

<a id="p01"></a>
## P01 · Pi

[Source collection](https://docs.pi.dev/latest) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P01.001 | M | D | Opening — Pi | Pi takes a goal and a working folder, then can inspect or edit files and run commands across multiple steps. |
| P01.002 | P | D | Start using Pi | Interactive sessions support adding files, directing ongoing work, and exporting results. Branching preserves session history while allowing a different approach. |
| P01.003 | M | D | Customize Pi | Pi supports reusable prompts, specialized instructions, executable integrations, terminal interface changes, and model connections. These customizations can be shared as packages. |
| P01.004 | M | D | Automate or embed Pi | Print mode supports one-off tasks and scripts; JSON streams events from one run; RPC controls a separate process; the TypeScript SDK embeds Pi in an application. |
| P01.005 | - | N | Find reference and setup information | This directory points to configuration references and platform-specific setup guides without defining additional behavior. |
| P01.006 | M | D | Work safely | Tools and extensions inherit the Pi process’s permissions. Project trust limits which resources load, not what tool calls can do. |

<a id="p02"></a>
## P02 · Quickstart

[Source](https://docs.pi.dev/latest/quickstart) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P02.001 | M | D | Opening — Quickstart | Pi works on local files from a terminal and requires model access through a supported provider, whether by subscription, API key, or local model. |
| P02.002 | M | D | 1. Install Pi | Pi’s installers pin every dependency. The npm installation requires Node.js 22.19 or newer and leaves transitive dependencies unpinned. Nix builds from source and handles updates separately. |
| P02.003 | M | D | 2. Start Pi | Pi uses its starting folder to find relevant files, instructions, and settings and to group saved sessions. The footer identifies the folder, model, and session status. |
| P02.004 | M | D | 3. Choose a model | The selected model generates responses. Provider login supports subscriptions or stored API keys; model selection can then switch among available models. |
| P02.005 | M | D | 4. Give Pi a task | Pi displays file reads, searches, commands, and edits without requesting approval each time. The documentation recommends sandboxing untrusted or unattended work. |
| P02.006 | P | D | Continue later | Pi saves sessions automatically. Continuing reopens the latest session for the current working folder, while the session picker allows a different choice. |
| P02.007 | - | N | Next steps | Links point to interactive controls, folder instructions, and model and provider selection without defining additional behavior. |
| P02.008 | M | D | Choose how to customize Pi | The table recommends the least powerful option that fits: folder files hold persistent instructions, templates reuse prompts, skills bundle task materials, and extensions add executable behavior. |
| P02.009 | M | D | Uninstall Pi | Removing the Pi executable does not remove configuration, credentials, sessions or packages from the agent directory. |

<a id="p03"></a>
## P03 · How Pi Works

[Source](https://docs.pi.dev/latest/how-pi-works) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P03.001 | C | D | Opening — How Pi Works | Pi stores conversation events in a session tree. Only the path ending at the current entry supplies history for the next request. |
| P03.002 | M | D | Agent loop | Pi records each response and its tool results. Steering messages enter between turns; follow-ups wait until pending work ends. Aborting returns queued messages to the editor. |
| P03.003 | P | D | Context | Pi converts active-branch history into model messages and includes tool definitions and skill descriptions in requests. It loads full skill instructions only when needed. |
| P03.004 | P | D | Sessions | Resuming at an earlier entry branches within the same JSONL file; forks and clones copy history to new files. Compaction summarizes older entries without deleting them. |
| P03.005 | M | D | Interfaces | All interfaces share session mechanics. Print mode emits the final response, JSON mode streams events, RPC supports two-way JSONL communication, and the SDK runs in process. |
| P03.006 | M | D | Extensions and resources | TypeScript extensions register capabilities inside Pi’s process. Packages distribute extensions alongside on-demand skills, reusable prompt text, and terminal color themes through npm or git. |
| P03.007 | M | D | Trust and permissions | Pi settles project trust before loading project settings and resources, then loads context files. Enabled tools inherit Pi’s operating-system permissions, and extensions run inside Pi’s process. |

<a id="p04"></a>
## P04 · Use Pi in the terminal

[Source](https://docs.pi.dev/latest/usage) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P04.001 | M | D | Opening — Use Pi in the terminal | Pi uses the working folder to locate project resources and group saved sessions. It may request trust confirmation before loading those resources. |
| P04.002 | M | D | Enter a prompt | Enter submits a prompt; Shift+Enter inserts a line break. The editor supports file search and path completion, while image input depends on terminal compatibility. |
| P04.003 | M | D | Follow Pi's work | Pi displays tool calls and their results without requesting approval for each call. Tool output can be collapsed, and the footer tracks context use. |
| P04.004 | M | D | Change direction | During work, Enter queues input until the current response and its tool calls finish; Alt+Enter waits for task completion. Canceling restores queued input to the editor. |
| P04.005 | M | D | Change the model or settings | The command menu manages model choice, reasoning level, provider access and preferences. Reasoning levels depend on the model; templates, skills and extensions can add commands. |
| P04.006 | P | D | Continue or start over | Pi saves sessions automatically unless persistence is disabled. Continuing reopens the working folder’s latest session; compaction reduces how much history the model receives. |
| P04.007 | M | D | Run a terminal command | Pi runs terminal commands in either mode. The single-prefix form adds output to the conversation; the doubled form keeps that output from the model. |
| P04.008 | M | D | Copy, export, or share results | Sharing defaults to Radius organization visibility with Radius authentication, otherwise to a private GitHub gist. The destination setting can override this; shared sessions may expose credentials. |
| P04.009 | M | D | Adjust the terminal | Default fullscreen mode fixes the editor and status area while the transcript scrolls; regular mode uses terminal scrollback. Mouse, shortcut and image support vary by terminal. |
| P04.010 | M | D | Collect diagnostic information | Pi writes rendered terminal lines and current session messages to a diagnostic log in the agent directory. The log may include file contents and tool output. |

<a id="p05"></a>
## P05 · Choose a Model

[Source](https://docs.pi.dev/latest/models) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P05.001 | M | D | Opening — Choose a Model | Pi supports sign-in and model selection for bundled providers without custom configuration; configuration is needed for an unlisted provider or endpoint. |
| P05.002 | M | D | Choose a connection | Connection options depend on credentials and protocol: Pi supports subscription sign-in, API keys, local GGUF routing, compatible endpoints and provider extensions. Cached catalog updates remain available offline. |
| P05.003 | M | D | Authenticate | Runtime keys take precedence over stored credentials, followed by model configuration keys, then environment or ambient cloud credentials. Provider extensions can define different authentication behavior. |
| P05.004 | M | D | Select a model | The picker shows models with usable provider credentials. Resuming a session restores its model and supported thinking level without changing new-session defaults. |
| P05.005 | M | D | Connect local models | The llama.cpp router discovers GGUF files and loads them on demand; Pi selects among loaded models. Other compatible local servers use endpoint configuration. |
| P05.006 | M | D | Configure a compatible endpoint | A model entry replaces the model with the same ID on that provider, or adds it if no model matches. |
| P05.007 | M | D | Describe model input and caching | Image resizing applies once, before storage; maxBytes counts base64-encoded bytes. Pi leaves historical images unchanged and requires a declared lifetime for the active cache-warming tier. |
| P05.008 | M | D | Map thinking levels | In thinkingLevelMap, strings specify provider effort values and null hides a level. The xhigh and max levels each require an explicit provider-supported string. |
| P05.009 | M | D | Configure sampling by thinking level | For OpenAI Completions, OpenAI Responses and Azure OpenAI Responses, sampling values take precedence per key: request first, effective Pi thinking level second, model default last. |
| P05.010 | M | D | Use decision models | Decision models answer structured questions rather than chat and are absent from the picker. The classifier type also includes llama.cpp chat models. |
| P05.011 | M | D | Use image models | Codemode generates images from text and optional reference images using provider chat credentials. Pi accounts for usage but does not save generated images to disk. |
| P05.012 | M | D | Add a custom provider | Provider extensions handle integrations that require streaming, model discovery or authentication behavior beyond Pi’s existing endpoint support. |
| P05.013 | - | N | Troubleshooting | Groups troubleshooting entries about model visibility, shell credentials, remote sign-in and rejected requests; the heading adds no behavior. |
| P05.014 | M | D | A model does not appear | A custom model can load from configuration yet remain hidden until Pi resolves credentials. The llama.cpp picker lists only models the router currently has loaded. |
| P05.015 | M | D | Authentication works in one shell only | Unlike a stored credential, an environment-supplied key is available only if the process launching Pi has that variable. |
| P05.016 | M | D | Sign-in opens a browser on a remote machine | A headless flow is an option when the provider supports it. Some providers let Pi accept the final redirect URL or authorization code. |
| P05.017 | M | D | A compatible endpoint rejects requests | Pi’s configured API type and compatibility settings determine the request fields and behavior the upstream endpoint must support. |

<a id="p06"></a>
## P06 · Sessions and Context

[Source](https://docs.pi.dev/latest/sessions) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P06.001 | C | D | Opening — Sessions and Context | Pi saves conversations as sessions, but only the active branch provides conversation history for the next model request. |
| P06.002 | P | D | Continue or switch sessions | Resumed sessions resolve project paths from their recorded directory. If it disappears, interactive continuation uses the current directory temporarily; forking creates a separate session there. |
| P06.003 | P | D | Choose how to branch | Navigating the session tree preserves existing branches. Forking starts a separate session from a selected user message; cloning copies the active branch instead. |
| P06.004 | C | D | Manage conversation context | Near the context limit, Pi normally summarizes older history for the model while retaining recent messages. The original entries remain intact, and summarization can fail. |
| P06.005 | P | D | Control session storage | Without a storage override, new sessions use the folder associated with their working directory, even when opened from a file elsewhere. Ephemeral sessions cannot resume after exit. |
| P06.006 | M | D | Export or share a session | Pi exports HTML or JSONL. Sharing defaults to Radius with Radius authentication, otherwise to a private GitHub gist; either export or upload can include file contents. |
| P06.007 | M | D | Report a bug | Bug reports include diagnostics and configuration without credential values, but optional transcripts or model summaries may contain sensitive data. Failed uploads offer a ZIP export. |

<a id="p07"></a>
## P07 · Run Pi safely

[Source](https://docs.pi.dev/latest/security) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P07.001 | M | D | Opening — Run Pi safely | Pi and its child processes normally inherit the launching account’s permissions. Pi does not require approval for every tool call, and transcript review does not restrict access. |
| P07.002 | M | D | Choose how to run Pi | Isolating only the built-in tools leaves Pi and other extensions on the host. Even whole-process isolation leaves explicitly shared files, credentials, and services accessible. |
| P07.003 | M | D | Understand project trust | Pi consults the project’s sessionDir setting before resolving trust. Declining trust cannot reverse that lookup or restrict the operating-system permissions available to tools. |
| P07.004 | M | D | Resources protected by project trust | Project settings, extensions, and other protected resources trigger a trust decision; an empty project configuration directory does not. Context files load independently unless context loading is disabled. |
| P07.005 | M | D | How Pi chooses a trust decision | A command-line override takes precedence, followed by the first eligible extension to decide, the nearest saved directory decision, and finally the global default, normally a prompt. |
| P07.006 | M | D | Project trust without an interactive prompt | Print, JSON, and RPC modes lack a trust prompt. Without a higher-priority decision, only an always-trust default permits protected resources to load. |
| P07.007 | M | D | Reduce impact and improve recovery | Extensions run within Pi itself, and exported sessions may expose file contents or credentials. Backups support recovery but do not limit access. |
| P07.008 | M | D | Report a security issue | The policy directs sensitive reports away from public issues. Expected local-agent behavior is generally out of scope unless it crosses a privilege boundary or grants new access. |

<a id="p08"></a>
## P08 · Run Pi in an isolated environment

[Source](https://docs.pi.dev/latest/containerization) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P08.001 | M | D | Opening — Run Pi in an isolated environment | Isolation can cover Pi itself or just selected tools. In the latter arrangement, Pi stays on the host. |
| P08.002 | M | D | Choose an isolation method | Whole-process isolation includes extensions. Docker passes credentials into the container, Docker Sandboxes offers proxy substitution, and OpenShell uses policies. Gondolin leaves nondelegating extensions on the host. |
| P08.003 | M | D | Decide what Pi can access | Writable mounts permit host-file changes; mounting Pi’s configuration exposes credentials and sessions. Processes can read supplied environment variables, and network access can carry output outside. |
| P08.004 | M | D | Run Pi in plain Docker | Plain Docker places the entire Pi process inside a container rather than isolating individual tool calls. |
| P08.005 | M | D | Build the image | The example image uses Node.js 24, installs Pi without running package scripts, and starts Pi with the workspace directory as its working folder. |
| P08.006 | M | D | Start Pi | The container receives the provider credential and mounted working folder. A separate named volume preserves Pi settings, credentials, and sessions without mounting the host’s Pi configuration. |
| P08.007 | M | D | Verify the workspace | The expected working directory is the container workspace. With the example’s writable mount, changes there also modify the corresponding host files. |
| P08.008 | M | D | Run Pi with Docker Sandboxes | Docker Sandboxes runs all of Pi inside the sandbox. Its proxy can substitute a host-held credential, but logging in inside the sandbox stores a real credential there. |
| P08.009 | M | D | Use a Claude Pro or Max token | The proxy exchanges the sandbox’s placeholder for the bearer token only for the configured host. A separate Anthropic API-key secret can add an unwanted second authentication header. |
| P08.010 | M | D | Start Pi | The Pi kit mounts the folder from which it launches. An existing sandbox also supports noninteractive Pi requests. |
| P08.011 | M | D | Run Pi with OpenShell | OpenShell supports local and remote sandboxes with policies governing file access, processes, networking, credential use, and model requests. |
| P08.012 | M | D | Select a gateway | OpenShell supports named gateways; a sandbox requires an active gateway, not merely a registered one. |
| P08.013 | M | D | Create the sandbox | A sandbox created from the Pi image contains Pi, its built-in tools, user shell commands, and tools supplied by extensions. |
| P08.014 | M | D | Transfer files to a remote sandbox | Remote gateways do not mount the host workspace; files need transfer or a separate checkout. Gateway inference routing can keep model credentials outside the sandbox. |
| P08.015 | M | D | Route tools through Gondolin | Gondolin runs built-in tools and shell commands in a local VM. File-based credentials stay with host Pi, but VM commands inherit environment variables that may contain keys. |
| P08.016 | M | D | Install the extension | The example installation copies Gondolin from a Pi source checkout into the user’s extensions directory and installs its dependencies with package scripts disabled. |
| P08.017 | M | D | Start Pi | Gondolin redirects built-in file and shell tools into the VM, but workspace edits reach the host. Other extensions run on the host unless they delegate operations. |

<a id="p09"></a>
## P09 · Local Models with llama.cpp

[Source](https://docs.pi.dev/latest/llama-cpp) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P09.001 | M | D | Opening — Local Models with llama.cpp | Pi integrates with the llama.cpp router, which discovers GGUF models without requiring all of them to stay in memory. |
| P09.002 | M | D | Install llama.cpp | macOS and Windows have a desktop installer; a command-line installation option serves Linux and users who do not want the desktop app. |
| P09.003 | M | D | Start the router | Without a model argument, the server runs as a router and loads models on demand by default. Supplying a model selects single-model mode instead. |
| P09.004 | M | D | Configure Pi | Pi accepts the router address and optional key through provider settings or environment variables. If the server requires a key, the values must match. |
| P09.005 | M | D | Manage models | Pi shows the shared router’s current model state and asks before unloading other models. Reconnecting refreshes that state without repeating an interrupted operation. |
| P09.006 | M | D | Classification | With llama.cpp 0.6.0 or later, Pi recognizes native decision models from metadata without loading them and lists them only as classifiers. Older builds list them as chat models. |
| P09.007 | M | D | Chat models as classifiers | Pi classifies each question using normalized next-token label probabilities rather than generated text. Repeating the state in each prompt doubles the context space needed for the state. |
| P09.008 | M | D | Troubleshooting | With autoload disabled, models must be loaded before they appear in the session picker. A smaller context or unloading another model can relieve memory pressure. |

<a id="p10"></a>
## P10 · Run Pi with NVIDIA RTX and llama.cpp

[Source](https://docs.pi.dev/latest/nvidia-rtx-llama-cpp) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P10.001 | M | D | Opening — Run Pi with NVIDIA RTX and llama.cpp | Each NVIDIA recipe targets one model and hardware configuration. Pi’s llama.cpp router can manage several models through presets and accepts the same options as the standalone server. |
| P10.002 | M | D | Before you begin | Router presets require a llama.cpp build with both the launcher and preset support. The build must also support the recipe’s features, and available memory must meet its requirements. |
| P10.003 | M | D | Convert the recipe to a preset | Preset section names become Pi model IDs. Model-file options use long keys, switches take Boolean values, and load-on-startup controls initial loading; host and port remain router settings. |
| P10.004 | M | D | Start the router | On first launch, the router downloads model files using the launch environment’s token if required. The model listing signals readiness when the preset ID shows loaded status. |
| P10.005 | M | D | Use the model in Pi | Pi selects the local router’s model by its preset section name. The recipe’s memory settings assume no other loaded model is using the GPU. |

<a id="p11"></a>
## P11 · Configure your terminal

[Source](https://docs.pi.dev/latest/terminal-setup) · 23 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P11.001 | M | D | Opening — Configure your terminal | Most modern terminals need no setup. Pi relies on extended key reports to distinguish modified Enter keys, but intermediaries and IDE terminals can lose those distinctions. |
| P11.002 | M | D | Troubleshooting | Pi can display its active shortcuts. The troubleshooting table distinguishes modifier failures confined to tmux from stray input appearing at the shell after Pi exits. |
| P11.003 | M | D | Kitty | Kitty reports modified keys using the protocol Pi expects, with no special keyboard configuration. |
| P11.004 | M | D | iTerm2 | Pi works with iTerm2’s default configuration in regular terminal mode; fullscreen scrolling is addressed separately. |
| P11.005 | M | D | Fix slow fullscreen scrolling | The setting applies throughout iTerm2 and can also change native trackpad scrolling. |
| P11.006 | M | D | Apple Terminal | On the same Mac, Pi checks Shift to distinguish Shift+Enter from Alt+Enter when Terminal sends ambiguous input. That fallback is unavailable over SSH. |
| P11.007 | M | D | Ghostty | Ghostty can remap Alt+Backspace. A legacy Shift+Enter mapping produces the same linefeed as Ctrl+J, masking the distinction even when Pi inserts a newline. |
| P11.008 | M | D | Open links in fullscreen mode | Fullscreen links remain clickable, but Pi’s mouse capture hides Ghostty’s hover cues. Shift+Command on macOS or Shift+Ctrl on Linux restores native link handling. |
| P11.009 | M | D | WezTerm | WezTerm normally conveys Shift+Enter through xterm extended keys; its enable_kitty_keyboard setting explicitly enables the Kitty protocol as an alternative. |
| P11.010 | M | D | Forward Alt+Enter on macOS | On macOS, WezTerm normally consumes Option+Enter for fullscreen. A key binding can forward it as Alt+Enter so Pi queues a follow-up instead. |
| P11.011 | M | D | Position an IME candidate window in WSL | In WSL, Pi’s showHardwareCursor setting can help a CJK input method position its candidate window at the text cursor. |
| P11.012 | M | D | Alacritty | Alacritty normally reports Shift+Enter, but macOS Option+Enter may lose its modifier. An explicit forwarding binding takes effect after Alacritty restarts. |
| P11.013 | M | D | VS Code integrated terminal | VS Code enables Kitty keyboard reporting by default from version 1.109.5 onward. Older versions can forward Shift+Enter with a binding limited to terminal focus. |
| P11.014 | M | D | Zed integrated terminal | Zed’s keymap can forward Shift+Enter, Ctrl+minus, and Ctrl+Alt+right bracket as distinct key sequences, with the bindings scoped to the terminal. |
| P11.015 | M | D | Windows Terminal | Pi uses its Windows and WSL shortcut defaults in Windows Terminal; the separate keybindings reference lists the full set. |
| P11.016 | M | D | Forward Shift+Enter | Native Windows Pi checks Shift when Return input is ambiguous. WSL and SSH lack this fallback; an explicit forwarding action takes effect after Windows Terminal restarts. |
| P11.017 | M | D | Use Alt+Enter for follow-ups | Windows Terminal reserves Alt+Enter for fullscreen, so Pi defaults to Ctrl+Q for follow-ups on Windows and WSL. Switching requires both terminal forwarding and Pi rebinding. |
| P11.018 | M | D | xfce4-terminal and Terminator | In xfce4-terminal and Terminator, modified Enter can arrive indistinguishably from plain Enter, making custom Ctrl+Enter and Shift+Enter shortcuts unreliable. |
| P11.019 | M | D | IntelliJ IDEA integrated terminal | IntelliJ IDEA may conflate Shift+Enter with Enter; Ctrl+J still inserts a newline. Showing Pi’s hardware cursor can help position an IME candidate window. |
| P11.020 | M | D | Override detected capabilities | Pi detects hyperlinks, images and truecolor automatically; settings outrank environment overrides. Pi defaults to 256 colors for GNU screen, and unsupported overrides can disrupt rendering. |
| P11.021 | M | D | Recover the terminal after Pi was killed | An abrupt exit can leave input reporting active, making reports appear at the shell prompt. Restarting and quitting Pi does not reset the affected pane. |
| P11.022 | M | D | Program status | Pi reports run progress and input waits without including prompts or model output. By default, reporting begins only after the terminal confirms support. |
| P11.023 | M | D | Program resume | Pi registers session resume details only when the terminal supplies a token. If no trust rule matches the startup flags, the terminal opens a shell instead. |

<a id="p12"></a>
## P12 · Configure shell commands

[Source](https://docs.pi.dev/latest/shell-aliases) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P12.001 | M | D | Opening — Configure shell commands | Pi starts a fresh non-interactive shell for each command, so Bash aliases are inactive by default and interactive startup files usually are not loaded. |
| P12.002 | M | D | Understand which shell Pi uses | Built-in Bash calls and user-entered commands share an executable. Unix can fall back to sh; Windows checks the configured path before Git Bash. PowerShell and extensions resolve separately. |
| P12.003 | M | D | Choose a Bash executable | shellPath selects the Bash executable after a settings reload. Windows paths accept forward slashes; backslashes need escaping in the settings file. |
| P12.004 | M | D | Run setup before every Bash command | Pi separates shellCommandPrefix from the requested command with a newline. Setup runs on every built-in Bash call and every user-entered shell command. |
| P12.005 | M | D | Enable Bash aliases | The prefix can enable alias expansion and load a dedicated alias file for each command. Its definitions must suit Bash; zsh startup files may be incompatible. |
| P12.006 | - | N | Troubleshooting | Groups troubleshooting entries about extension tools, shell selection, and setup that waits for input; the heading adds no behavior. |
| P12.007 | M | D | The prefix works for ! but not for an extension tool | shellCommandPrefix applies to Pi’s built-in Bash execution. An extension controls setup for any shell tool it supplies, including a replacement for the built-in tool. |
| P12.008 | M | D | shopt is not found | A missing Bash option-setting builtin indicates that Pi fell back to sh or that shellPath selects another shell; Bash-specific setup requires Bash. |
| P12.009 | M | D | A setup command waits for input | Prefix setup runs non-interactively before each Bash command, so a prompt waiting for input can prevent the requested command from starting. |

<a id="p13"></a>
## P13 · Run Pi in tmux

[Source](https://docs.pi.dev/latest/tmux) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P13.001 | M | D | Opening — Run Pi in tmux | Pi runs inside tmux, but without extended key reporting it may receive identical input for Enter, Shift+Enter, and Ctrl+Enter. |
| P13.002 | M | D | Check your tmux version | The recommended key format depends on the tmux version: 3.5 and later use CSI-u, while 3.2–3.4 need an older configuration. |
| P13.003 | M | D | Enable extended keys in tmux 3.5 or newer | When Kitty keyboard reporting is unavailable directly, Pi requests extended keys. For tmux 3.5 and later, CSI-u is the recommended format for forwarding modified keystrokes. |
| P13.004 | M | D | Restart tmux | Key settings apply to the tmux server. A fresh server picks up the changes; stopping the previous server ends all its sessions and risks unsaved work. |
| P13.005 | M | D | Verify modified keys | Key distinctions depend on the outer terminal. Shift+Enter adds a newline; Enter submits. Follow-ups use Alt+Enter on macOS and Linux, Ctrl+Q by default on Windows and WSL. |
| P13.006 | M | D | Use tmux 3.2 through 3.4 | tmux 3.2–3.4 supports extended keys through xterm’s modifyOtherKeys format, which Pi understands, but lacks the CSI-u setting. Modified Enter shortcuts are unreliable on earlier versions. |
| P13.007 | M | D | Known issues | tmux 3.6 may leave stray text in Pi’s editor at startup. The documented remedy is a tmux upgrade, not a Pi theme change. |

<a id="p14"></a>
## P14 · Run Pi on Windows

[Source](https://docs.pi.dev/latest/windows) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P14.001 | M | D | Opening — Run Pi on Windows | Pi defaults to Git Bash when running natively on Windows, where PowerShell is optional. Under WSL, Pi uses the Linux distribution’s Bash. |
| P14.002 | M | D | Choose native Windows or WSL | Native Pi can use PowerShell modules for model calls while editor commands stay in Bash. Under WSL, the selected distribution supplies both Bash and development tools. |
| P14.003 | M | D | Use Git Bash on native Windows | Native Bash lookup checks shellPath, standard Git locations, the installation supplying Git on PATH (Git 2.47 onward), then Bash on PATH. Failed lookup lists checked locations. |
| P14.004 | M | D | Let the model use PowerShell | Only native Pi can replace the model’s Bash tool with PowerShell after restart. It prefers modern PowerShell, falls back to Windows PowerShell, and leaves editor commands on Bash. |
| P14.005 | M | D | WSL | Path conversion and extra Git branch polling recognize standard WSL drive mounts only. Pi uses standard input with the legacy launcher to avoid quoting problems. |
| P14.006 | M | D | Use a custom Bash executable | The shellPath setting selects a Bash executable outside the usual search locations. Windows path backslashes require doubling in the JSON value. |
| P14.007 | M | D | Choose a terminal | The table recommends Windows Terminal for its current console host and lists VS Code, Tabby and WezTerm nightly as working. Alacritty requires two Windows Terminal components alongside its executable. |
| P14.008 | M | D | Configure Windows Terminal | Windows Terminal may need configuration for Shift+Enter and Alt+Enter. Pi’s keybindings reference lists the Windows and WSL shortcut defaults. |
| P14.009 | M | D | Known issues | The built-in console host can crash when leaving fullscreen; classic console can redraw each keystroke on a separate row in regular mode. No built-in fix date is given. |

<a id="p15"></a>
## P15 · Run Pi on Android with Termux

[Source](https://docs.pi.dev/latest/termux) · 10 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P15.001 | M | D | Opening — Run Pi on Android with Termux | Pi supports typing, file operations and shell use in Termux on Android. With Termux:API it can exchange clipboard text, but not paste images. |
| P15.002 | M | D | Before you begin | The guide specifies GitHub or F-Droid because the Play Store build is deprecated. Termux:API is optional for clipboard text or device API access. |
| P15.003 | M | D | Install Pi | The documented setup uses Node.js and Git, installs Pi globally through npm with install scripts disabled, and starts Pi in the chosen working folder. |
| P15.004 | M | D | Access Android shared storage | Android permission approval makes shared storage accessible directly and through Termux-created links. Tools and commands inherit the Termux process’s storage permissions. |
| P15.005 | M | D | Use clipboard commands | Pi uses the Termux:API app and command-line package to copy text. Its paste shortcut inserts clipboard text into the editor without attaching images. |
| P15.006 | M | D | Add Termux-specific instructions | Pi recognizes Termux but does not infer Android interaction preferences. Its agent configuration file records those preferences; changes during a session require a reload. |
| P15.007 | - | N | Troubleshooting | Groups troubleshooting entries for clipboard integration, shared storage and locating Pi after installation; the heading adds no separate behavior. |
| P15.008 | M | D | Clipboard integration fails | Clipboard integration requires the command-line package and a Termux:API app from the same source as Termux. A failed standalone check points to Termux:API rather than Pi. |
| P15.009 | M | D | Shared storage reports permission denied | Access through either Termux storage links or the direct shared-storage path depends on Android approval of the Termux storage request. |
| P15.010 | M | D | Pi is not found after installation | A fresh shell can locate Pi only if the package is installed and npm’s global executable directory is on the shell’s search path. |

<a id="p16"></a>
## P16 · Configuration

[Source](https://docs.pi.dev/latest/configuration) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P16.001 | M | D | Opening — Configuration | Pi normally waits for project trust before loading project configuration, but reads sessionDir earlier to locate sessions. |
| P16.002 | M | D | Agent directory | The agent directory holds user settings, credentials, and resources shared across projects. Its location is configurable through an environment variable or SDK option. |
| P16.003 | M | D | Project .pi directory | Trusted projects can supply a replacement system prompt or additions to it. Each project file takes precedence over its same-named user file without merging. |
| P16.004 | M | D | Context files | Context discovery requires no project trust. Pi includes agent-directory context alongside context from the working directory and its ancestors; overrides replace only same-directory instructions. |

<a id="p17"></a>
## P17 · Prompt Templates

[Source](https://docs.pi.dev/latest/prompt-templates) · 4 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P17.001 | M | D | Opening — Prompt Templates | Pi exposes Markdown prompts as reusable editor commands that accept arguments without adding executable behavior. It loads project templates only after trust is granted. |
| P17.002 | M | D | Create a template | The filename names the command. Completion shows the description or, if absent, the first nonblank line. Active sessions need a reload to pick up changes. |
| P17.003 | M | D | Use a template | Unless a matching extension command handles the input, extensions receive it before Pi substitutes individual, joined or sliced arguments. Unmatched quotes remain literal. |
| P17.004 | M | D | Add it to Pi | Standard prompt directories load only immediate Markdown files. Settings and packages can select nested files; project templates appear in the editor only after trust is granted. |

<a id="p18"></a>
## P18 · Skills

[Source](https://docs.pi.dev/latest/skills) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P18.001 | M | D | Opening — Skills | Pi advertises skills by name and description but defers loading detailed guidance until needed. Skills can include supporting files; most invalid fields trigger warnings rather than blocking startup. |
| P18.002 | M | D | Create a skill | SKILL.md contains frontmatter and instructions. Its description guides skill selection, and Pi supplies the skill directory so the model can resolve references to bundled files. |
| P18.003 | M | D | Understand how skills load | Startup context includes names, descriptions and paths, not full instructions. Explicit invocation loads a skill even when command discovery is disabled; arguments become a user request. |
| P18.004 | M | D | Add it to Pi | Pi discovers skill directories recursively. Its ancestor search for project Agent Skills stops at the repository root when present. Project skills can direct script execution or file changes. |
| P18.005 | M | D | Write portable frontmatter | Pi parses but ignores allowed-tools, skips malformed or descriptionless definitions, and warns on duplicate names while retaining the first discovered. Directory and declared names may differ. |
| P18.006 | M | D | Validate and share a skill | Startup diagnostics help check discovery; reloading picks up edits during a session. Pi packages distribute skills through npm or Git and declare required runtime dependencies. |

<a id="p19"></a>
## P19 · Customize Pi with themes

[Source](https://docs.pi.dev/latest/themes) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P19.001 | M | D | Opening — Customize Pi with themes | Themes set colors for interactive sessions and HTML exports. Pi offers system, dark and light themes, supports custom palettes and can follow terminal appearance. |
| P19.002 | M | D | Use your terminal's colors | The default system theme uses terminal-reported colors. Pi waits up to 100 ms at startup, falls back to ANSI colors and applies late replies. |
| P19.003 | M | D | Choose a theme | The theme setting stores one name or a light-first, dark-second pair. Automatic selection follows terminal appearance and defaults to dark if detection fails. |
| P19.004 | M | D | Create a custom theme | Pi automatically reloads the active user theme only from a matching JSON filename in the agent’s themes directory; other sources require an explicit reload. |
| P19.005 | M | D | Understand the theme file | Theme files require a unique name and a colors field for interface roles. The vars field supports chained references, but missing or circular references invalidate the theme. |
| P19.006 | M | D | Find the color to change | Five optional interface colors inherit other role values; for example, the scrollbar thumb defaults to text. Omitted HTML backgrounds derive from the user message background. |
| P19.007 | M | D | Load a theme from a project or package | Project themes load only after project trust is granted. Theme names must be unique across loaded sources; Pi reports duplicates as resource collisions. |

<a id="p20"></a>
## P20 · Pi Packages

[Source](https://docs.pi.dev/latest/packages) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P20.001 | M | D | Opening — Pi Packages | A directory or npm package can distribute several Pi customizations together. Pi finds resources in standard directories or at paths declared in the package manifest. |
| P20.002 | M | D | Install and manage packages | Project packages require project trust. A failed startup installation skips that package until a restart or reload retries it; explicit installation and update operations report failure. |
| P20.003 | M | D | Choose a source | Updates preserve pinned npm versions and git refs. Pi resolves relative local paths against the declaring settings file and loads local resources without copying them. |
| P20.004 | M | D | Create a package | Pi discovers resources in standard directories without a manifest. Manifest patterns resolve from the package root; glob traversal can miss hidden or symlinked resource roots. |
| P20.005 | M | D | Show a changelog | Pi silently records the initial version. On a fresh launch, it shows newer changelog entries only for packages that load an extension and have advanced in version. |
| P20.006 | M | D | Declare dependencies | Pi installs runtime dependencies for npm and git sources but leaves local dependencies untouched. Host libraries belong in peerDependencies because bundled copies can duplicate runtime state. |
| P20.007 | M | D | Select package resources | A missing resource filter loads all package-allowed items of that type; an empty list loads none. Exact-path and glob filters cannot expand the manifest’s scope. |
| P20.008 | M | D | Understand scope and identity | Matching declarations load once by npm name, git repository regardless of ref, or absolute local path. Project entries replace personal entries unless disabled autoload makes them filters. |

<a id="p21"></a>
## P21 · MCP Servers

[Source](https://docs.pi.dev/latest/mcp) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P21.001 | M | D | Opening — MCP Servers | Pi makes MCP tools and resources available to the model through two supported transports: stdio and streamable HTTP. |
| P21.002 | M | D | Quick setup | Pi saves new servers at user scope unless project scope is selected. A running session needs a reload to pick up external configuration changes. |
| P21.003 | M | D | Configure servers | Pi reads project settings only after trust is granted. Without transport details, a same-name project entry overrides only enablement and tool exposure, preserving credentials. |
| P21.004 | M | D | Configuration rules | Pi treats hyphens and underscores as equivalent in server names and rejects duplicates. It reports invalid entries without blocking connections to other servers. |
| P21.005 | M | D | Inspect or change a server | The session manager lists disabled servers too. It saves exposure and enablement changes to the defining file, which can be a project override. |
| P21.006 | M | D | Diagnose connection problems | Pi connects enabled servers in the background. Only servers with direct tools can delay the first prompt, and that wait is capped at ten seconds. |
| P21.007 | M | D | Protocol versions | Pi tries the older handshake first, so dual-version servers use the earlier revision unless configured otherwise. Rejection triggers discovery for the stateless revision. |
| P21.008 | M | D | Migrate configuration from another client | Pi accepts Claude and Cursor server entries unchanged. VS Code input prompts need environment-variable equivalents, while Codex server definitions need conversion from TOML to JSON. |
| P21.009 | M | D | Authenticate with OAuth | Pi uses OAuth for HTTP servers without an authorization header or provider credential setting. Sign-ins are keyed by both server name and URL. |
| P21.010 | M | D | Send a provider token instead of OAuth | Pi retrieves the provider credential for each call. Only user-level configuration can select this method, and non-loopback destinations require HTTPS. |
| P21.011 | M | D | Control tool exposure | Pi defaults to indirect tool access through codemode. Individual tool settings override server exposure: exact names take precedence, then the first matching pattern applies. |
| P21.012 | M | D | Use resources | Pi returns text and images directly but supplies file paths for other binary resources. It retries transient HTTP failures once for resource reads and listings, not tool calls. |
| P21.013 | M | D | Permissions | Extension permission gates apply to MCP calls, including scripted calls. Extensions can use server-declared hints when deciding whether to require confirmation. |
| P21.014 | - | N | Extensions and SDK | This heading groups extension registration, built-in replacement, and SDK integration; it adds no behavior of its own. |
| P21.015 | M | D | Add servers from extensions | Extensions register servers for one session. A same-name file entry takes precedence, and shell management commands see only file-configured servers. |
| P21.016 | P | D | Replace the built-in MCP support | When an extension replaces the session’s MCP manager, Pi skips its built-in server configuration for that session. Shell management commands still use the built-in implementation. |
| P21.017 | M | D | Use MCP from the SDK | SDK sessions omit built-in extensions by default. MCP support requires explicit loading, with codemode and tool search needed for their respective exposure modes. |

<a id="p22"></a>
## P22 · Extensions

[Source](https://docs.pi.dev/latest/extensions) · 134 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P22.001 | M | D | Opening — Extensions | TypeScript extensions can intercept events, add tools and commands, and inspect prompts or credentials because they run inside Pi with its operating-system permissions. |
| P22.002 | M | D | Quick Start | An extension can request confirmation for a class of tool calls and return a blocking decision on refusal; this is an example, not a default approval policy. |
| P22.003 | M | D | Extension Locations | Pi searches global and project extension locations one directory level deep. Project-local entries load only after project trust is established. |
| P22.004 | M | D | Available Imports | Pi maps supported imports and legacy names to shared host modules. Distributed packages need runtime dependencies declared separately because installation omits development dependencies. |
| P22.005 | M | D | Tool parameter schemas and TypeBox | Pi coerces loosely typed arguments before JSON Schema validation. TypeBox refinements and custom formats are not checked, and codecs pass JSON values through without decoding. |
| P22.006 | M | D | Writing an Extension | Pi loads TypeScript without a separate compilation step and waits for the default factory to finish before session startup, resource discovery, or processing queued provider registrations. |
| P22.007 | M | D | Async factory functions | Models discovered by an asynchronous factory appear at startup and in model listings. Changes during the process lifetime require the provider’s separate refresh mechanism. |
| P22.008 | M | D | Long-lived resources and shutdown | A factory can run without a session. Background resources therefore belong to session startup or first use, with cleanup that tolerates repeated shutdown calls. |
| P22.009 | M | D | Extension Styles | Pi supports single-file extensions, directories with an index entry point, and packages whose manifest identifies entry points and whose installed dependencies resolve automatically. |
| P22.010 | - | N | Events | This heading groups lifecycle and event-handler documentation without adding any event behavior of its own. |
| P22.011 | M | D | Lifecycle Overview | Each turn makes one model request. Retries or queued messages can start another run after an end event; only the settled event signals final idleness. |
| P22.012 | M | D | Handler Composition | Extension load order comes first, then handler registration order. Notifications ignore return values, transformations pass results forward, and gates can stop normal processing. |
| P22.013 | - | N | Startup Events | This heading introduces startup event documentation without specifying when a particular hook runs or what it returns. |
| P22.014 | M | D | project_trust | Only global or explicitly loaded command-line extensions participate before project trust is resolved. The first definite decision replaces the built-in prompt and can optionally persist. |
| P22.015 | - | N | Resource Events | This heading groups resource discovery and server registration events without defining either event’s contract. |
| P22.016 | M | D | resources_discover | After session start, extensions can contribute skill, prompt, and theme paths. The discovery reason distinguishes a reload from ordinary startup. |
| P22.017 | M | D | mcp_servers_change | Once extensions are bound, server additions and removals report the full resulting registry. Handling this event designates the extension responsible for connecting those servers. |
| P22.018 | - | N | Session Events | This section groups session events and points to separate storage and session-manager documentation without defining a hook. |
| P22.019 | M | D | session_start | The session-start event identifies why the session opened. It includes the previous session file for new, resumed, or forked sessions, not for startup or reload. |
| P22.020 | M | D | session_info_changed | Setting the session’s display name emits its normalized value; clearing the name leaves the event’s name field undefined. |
| P22.021 | M | D | session_before_switch | Extensions can cancel session creation or resumption. Only resumption identifies a destination file beforehand; either successful action shuts down the old instance and reloads extensions. |
| P22.022 | M | D | session_before_fork | Extensions can cancel a fork or clone. A fork branches before the selected entry, a clone at it; both report a fork on startup. |
| P22.023 | M | D | session_before_compact / session_compact / session_compact_failed | Extensions can cancel compaction or supply a summary. Outcome events identify the trigger and retry intent; failures distinguish cancellation from errors carrying a diagnostic message. |
| P22.024 | M | D | session_before_tree / session_tree | Extensions can cancel tree navigation, but Pi uses an extension summary only if the user requested one. After navigation, Pi identifies the previous and new leaves. |
| P22.025 | M | D | session_shutdown | Before tearing down a session runtime, Pi reports the reason so extensions can release session resources. Replacement flows also identify the destination session file. |
| P22.026 | - | N | Agent Events | Groups the following agent lifecycle event descriptions without specifying any event behavior itself. |
| P22.027 | M | D | before_agent_start | Before a run, extensions can add a persistent message or revise the prompt. Later handlers see earlier revisions; tool selection changes affect both declarations and execution. |
| P22.028 | M | D | agent_start / agent_end / agent_before_settle / agent_settled | A run can end before automatic work finishes. Before settlement, handlers may request one continuation; abort preserves valid entries but suppresses continuation. Settlement itself only notifies. |
| P22.029 | M | D | ui_prompt_start / ui_prompt_end | Pi reports overlapping blocking prompts as one waiting interval. Showing or closing a prompt does not wait for notification handlers to finish. |
| P22.030 | M | D | turn_start / turn_end | After saving turn messages, Pi chains handlers’ proposed entries and validates them together before appending; writes are not atomic. An already-pending request satisfies a continuation. |
| P22.031 | M | D | message_start / message_update / message_end | Start and end events cover every message role, while streaming updates cover only assistant messages. An end handler can replace a message but not its role. |
| P22.032 | M | D | tool_execution_start / tool_execution_update / tool_execution_end | For parallel tools, starts follow the assistant’s call order, updates can interleave, and ends follow completion order. Final result messages return to the original call order. |
| P22.033 | M | D | context | Before each model call, handlers can edit a conversation copy without system messages. If the list changes, Pi restores the prompt and tool declarations ahead of it. |
| P22.034 | M | D | context_with_system | After ordinary context edits, handlers receive system messages too. Pi requires a leading system message; removing later system messages also removes their declarations and prompt changes. |
| P22.035 | M | D | before_provider_headers | Handlers can add, replace, or delete assembled request headers. Retries reuse those headers without invoking the hook again. |
| P22.036 | M | D | before_provider_request | Before transmission, handlers can replace the serialized payload for subsequent handlers and the provider. Pi’s prompt accessor does not reflect payload-level edits. |
| P22.037 | M | D | after_provider_response | Pi reports HTTP responses, including errors and retry attempts, before consuming successful streams. Coverage varies by provider and excludes WebSockets and errors within an open stream. |
| P22.038 | M | D | provider_stream_event | Pi exposes parsed stream events before normalization without saving them. The data need not match wire bytes, and waiting for each handler can slow stream consumption. |
| P22.039 | M | D | cache_warming_decision | Pi exposes its estimated refresh cost, miss cost, and continuation probability. The last explicit override determines the action; stopping suspends warming until the next actual request. |
| P22.040 | - | N | Model Events | Groups notifications about model selection and thinking-level changes without defining behavior of its own. |
| P22.041 | M | D | model_select | Model selection reports the new model, its predecessor if any, and the selection source. Session restoration exposes the active model at startup without firing this event. |
| P22.042 | M | D | thinking_level_select | A thinking-level change reports both the old and new levels; handlers can update the interface, but their return values have no effect. |
| P22.043 | - | N | Tool Events | Groups documentation on tool calls, custom input types, and tool results; the heading adds no execution rules. |
| P22.044 | M | D | tool_call | In the default parallel mode, sibling calls from the same assistant message undergo preflight sequentially, then execute concurrently. |
| P22.045 | M | D | Typing custom tool input | For custom tools, the type guard takes the tool name and its exported, schema-derived input type so handlers can access typed fields. |
| P22.046 | M | D | tool_result | Result handlers apply patches in extension load order. Replacing content discards structured content unless supplied again. Final messages follow assistant source order, not parallel completion order. |
| P22.047 | - | N | User Bash Events | Groups documentation for user-initiated shell events without specifying how those events are handled. |
| P22.048 | M | D | user_bash | The first handler supplying a backend or completed result ends propagation. The backend executes the request; a completed result records it without execution. Unhandled requests run locally. |
| P22.049 | - | N | Input Events | Introduces the user-input event section without defining any additional processing rules. |
| P22.050 | M | D | input | The extension input event does not represent every kind of input. An audit based only on that stream cannot establish that no input was handled. |
| P22.051 | M | D | ExtensionContext | Handlers share a base context. Tool execution receives additional access to tools and their invocation, while command handlers receive a command-specific context. |
| P22.052 | M | D | ctx.ui | The ui field exposes user-interaction methods; the separate Custom UI section documents individual methods. |
| P22.053 | M | D | ctx.mode | The mode field distinguishes TUI, RPC, JSON, and print runs. Direct terminal rendering and terminal input are TUI-specific. |
| P22.054 | M | D | ctx.hasUI | UI availability is true for TUI and RPC, false for print and JSON. In RPC, some terminal-specific methods do nothing or return defaults. |
| P22.055 | M | D | ctx.cwd | The cwd field identifies the working directory. Project-local configuration paths use the distribution’s configuration directory name, which can differ across branded builds. |
| P22.056 | M | D | ctx.isProjectTrusted() | The project trust check reports effective trust for the current session, accounting for temporary decisions and command-line overrides as well as saved decisions. |
| P22.057 | M | D | ctx.sessionManager | The session manager exposes read-only entries, branches, and compacted context. Tool-call handlers see the current assistant message but may not see results from sibling calls. |
| P22.058 | M | D | ctx.modelRegistry / ctx.model / ctx.thinkingLevel / ctx.scopedModels | The registry resolves provider authentication without a loaded model. Context exposes the active model and thinking level; an empty session scope leaves all available models usable. |
| P22.059 | M | D | Streaming model calls | Registry streaming and completion resolve authentication for configured providers, including extension registrations. Streaming exposes response events and a final message; setup failures yield error events and results. |
| P22.060 | M | D | ctx.signal | The current turn’s cancellation signal lets nested operations respond to an abort. No signal is available outside an active turn. |
| P22.061 | M | D | ctx.isIdle() / ctx.abort() / ctx.hasPendingMessages() | Pi reports itself as busy during agent runs, automatic retries, retries after compaction, and queued continuations. |
| P22.062 | M | D | ctx.shutdown() | RPC shutdown is immediate when idle with no command in progress. Otherwise it waits for the current command, including its response, or the active run to finish. A request during extension-started compaction waits for the next command or run to finish. |
| P22.063 | M | D | ctx.getContextUsage() | Pi estimates context usage for the active model from the latest available assistant usage report and an estimated token count for subsequent messages. |
| P22.064 | M | D | ctx.compact() | Compaction starts without blocking the caller. Separate callbacks report the result on success or the error on failure. |
| P22.065 | M | D | ctx.getSystemPrompt() | Before a turn starts, the returned prompt includes earlier extensions’ edits but not later extensions’ changes, context-message edits, or provider-request rewrites. |
| P22.066 | M | D | ExtensionCommandContext | Command handlers receive extra session controls that event handlers lack because invoking those controls from an event handler could cause a deadlock. |
| P22.067 | M | D | ctx.getSystemPromptOptions() | The base prompt options can contain entire context files. They exclude per-turn prompt edits and later changes to messages or the provider request. |
| P22.068 | M | D | ctx.waitForIdle() | The idle wait completes only after the agent settles, including automatic retries, retries after compaction, and queued continuations. |
| P22.069 | M | D | ctx.newSession(options?) | A new session can record its parent file and receive initial entries during setup. Subsequent work uses the replacement context; an extension can cancel creation. |
| P22.070 | M | D | ctx.fork(entryId, options?) | By default, a fork excludes the selected user message and restores its prompt for editing. Forking through the selected entry copies the path without restoring text. |
| P22.071 | M | D | ctx.navigateTree(targetId, options?) | Tree navigation rejects conflicting responses, compaction, or navigation without changing branches, even when summarization is disabled. A missing target also causes rejection. |
| P22.072 | M | D | ctx.switchSession(sessionPath, options?) | Pi switches to a selected session file unless an extension cancels the switch. The post-switch callback receives a context bound to the destination session. |
| P22.073 | M | D | Session replacement lifecycle and footguns | The replacement callback runs in the original closure after teardown and replacement startup. Its fresh context targets the new session; previously captured objects do not. |
| P22.074 | M | D | ctx.reload() | Reload refreshes resources and restarts the extension runtime, but the invoking handler continues running its old version. Tools cannot reload directly or during an active run. |
| P22.075 | - | N | ExtensionAPI Methods | This heading groups extension API methods and introduces no behavior or constraints of its own. |
| P22.076 | M | D | pi.on(event, handler) | Handlers run by extension load order, then registration order. Unsubscribing removes one registration, and registration changes leave an ongoing dispatch unaffected. |
| P22.077 | M | D | pi.registerTool(definition) | Tools registered after startup appear immediately without reloading. Registration activates direct and model-only tools by default unless the definition disables initial activation. |
| P22.078 | M | D | pi.sendMessage(message, options?) | Custom messages enter model context. Steering can deliver before the next model call; follow-ups wait for tool work to finish. Next-turn delivery never starts a turn. |
| P22.079 | M | D | pi.sendUserMessage(content, options?) | Pi treats submitted text or images as user input. During streaming, it rejects messages without a delivery mode; command and template expansion require explicit opt-in. |
| P22.080 | M | D | pi.appendEntry(customType, data?) | Extensions can recover saved custom entries after reload. A renderer can display them in interactive chat, but the model never receives them as context. |
| P22.081 | M | D | pi.setSessionName(name) | A session display name replaces the opening message as the identifier shown in the session selector. |
| P22.082 | M | D | pi.getSessionName() | Extensions can read the current session’s display name if one has been assigned. |
| P22.083 | M | D | pi.setLabel(entryId, label) | Extensions can add or clear bookmarks on individual conversation entries. The tree selector displays these labels, and restarting Pi preserves them. |
| P22.084 | M | D | pi.registerCommand(name, options) | Pi retains commands with duplicate names, numbering them by extension load order. Commands can also supply argument suggestions asynchronously. |
| P22.085 | M | D | pi.getCommands() | Pi lists commands available through prompts in extension, template, then skill order. The sourceInfo field identifies provenance; interactive-only built-ins are absent. |
| P22.086 | M | D | pi.registerMessageRenderer(customType, renderer) | A renderer controls how the terminal displays a matching custom message; the message still contributes to model context. |
| P22.087 | M | D | pi.registerMarkdownTransformer(transformer, options?) | Markdown transformers run in extension load order and affect only interactive display. If one fails, the next receives the last successful result. |
| P22.088 | M | D | pi.registerEntryRenderer(customType, renderer) | A type-specific renderer can show a saved entry as a compact card with expandable details, without adding the entry to model context. |
| P22.089 | M | D | pi.registerShortcut(shortcut, options) | Extensions can bind a keyboard combination in Pi’s keybinding format to a handler that receives the current context. |
| P22.090 | M | D | pi.registerFlag(name, options) | Extensions can declare a command-line flag with a default. The factory sees that default; the supplied value becomes available after loading. |
| P22.091 | M | D | pi.exec(command, args, options?) | Pi starts a process without a shell. If combined standard output and error exceed the default 256 MiB limit, Pi terminates it and returns truncated output. |
| P22.092 | M | D | pi.getActiveTools() / pi.getAllTools() / pi.setActiveTools(names) | Pi lists active tool names and configured tool metadata. Changing the active set ignores hidden or unknown tools; deferred and codemode tools remain callable from codemode scripts. |
| P22.093 | M | D | pi.setModel(model) | A model change survives session resumption without affecting new-session defaults. Selection returns false if the provider lacks configured authentication. |
| P22.094 | M | D | pi.getThinkingLevel() / pi.setThinkingLevel(level) | Pi limits thinking levels to model capabilities, using off for non-reasoning models. The selected level survives session resumption without changing new-session defaults. |
| P22.095 | M | D | pi.events | Extensions exchange data through a shared event bus, where listeners subscribe to named events that other extensions can emit. |
| P22.096 | M | D | pi.registerProvider(name, config) | Pi queues provider registrations until runner initialization, then applies later registrations immediately. Supplying a model list replaces the provider’s existing models rather than extending them. |
| P22.097 | M | D | pi.unregisterProvider(name) | After initial loading, removing a provider immediately removes its models and restores any built-ins it overrode. An unregistered name has no effect. |
| P22.098 | M | D | pi.registerVirtualModel(model) / pi.unregisterVirtualModel(provider, id) | The session identifies the selected virtual model, while each assistant message records the physical model and thinking level chosen for that request. |
| P22.099 | M | D | pi.registerMcpServer(name, config) / pi.unregisterMcpServer(name) / pi.getMcpServers() | Extensions can register an MCP server for their current session; the heading also lists removal and enumeration, not persistence to configuration files. |
| P22.100 | M | D | pi.registerToolRenderer(resolver) | A resolver can supply a display for an unregistered tool or defer to later resolvers in extension load order and then to the registered tool. |
| P22.101 | M | D | pi.getSettings() | The settings accessor returns a copy reflecting both global and project settings after overrides take effect. |
| P22.102 | M | D | State Management | Tool result details let an extension restore state at startup or after a branch change. Reconstruction follows only the active branch, excluding abandoned histories. |
| P22.103 | M | D | Custom Tools | Custom tools run in parallel by default. The shared per-file queue prevents lost updates only when it covers the entire read, modification, and write. |
| P22.104 | M | D | Tool Definition | Even partial results require model-facing content and a consistent details type. Pi skips the follow-up model call only when every finalized result requests termination. |
| P22.105 | M | D | Overriding Built-in Tools | A same-name extension tool silently replaces the built-in and must preserve its result shape. Omitted renderer slots inherit built-in behavior; prompt metadata does not. |
| P22.106 | M | D | Remote Execution | Built-in tools can delegate operations to remote systems. A streaming reader retains only displayed lines; without streaming, even a limited read loads the whole file. |
| P22.107 | M | D | Output Truncation | Built-in output stops at the first limit reached: 50 KB or 2,000 lines. The example identifies the temporary file containing the full output. |
| P22.108 | M | D | Multiple Tools | Several tools in one extension can share a database connection; the example closes it at session shutdown if it exists. |
| P22.109 | M | D | Custom Rendering | Custom call and result renderers serve both the terminal and HTML exports. Each defined renderer must return a component; omitted slots fall back independently. |
| P22.110 | M | D | renderCall | The example updates the previous header component when available, showing the tool name and action, with argument text only when present. |
| P22.111 | M | D | renderResult | The result example distinguishes streaming progress from errors and lists items only when expanded. An intentionally blank slot still returns an empty component. |
| P22.112 | M | D | Keybinding Hints | Renderer-provided helpers reflect the user’s configured shortcuts; keyHint adds a description, while keyText returns an empty string when no key is assigned. |
| P22.113 | M | D | Best Practices | The default box supplies padding; a tool that draws its own shell takes responsibility for framing, padding, and background. |
| P22.114 | M | D | Fallback | When a renderer is missing or throws, Pi displays the tool name for a call or the result’s raw text for output. |
| P22.115 | M | D | Dynamic Tool Loading | Extensions can change the active tools during execution; Pi ignores unknown or hidden names. Providers unable to represent the change receive a checkpoint that may invalidate cached context. |
| P22.116 | M | D | Search tool example | The loader ranks two initially inactive tools by keyword matches. When it activates a match, the model sees the full revised list on its next request. |
| P22.117 | M | D | Tool Exposure | Exposure controls model visibility separately from whether other tools can call a tool. Hidden tools remain registered but unreachable; annotations used for approval decisions are unverified. |
| P22.118 | M | D | Calling Other Tools | Nested tool errors return as error results. The parent decides what reaches the transcript; its result can carry metadata for up to 256 nested calls. |
| P22.119 | M | D | MCP Servers | Extension servers registered during loading connect at session start; later registrations connect immediately. Registrations expire with the session, and same-name configuration entries take precedence. |
| P22.120 | M | D | Custom UI | The UI interface supports user interaction and custom rendering of messages and tool output. The separate terminal UI reference covers component focus, overlays, themes, and rendering performance. |
| P22.121 | M | D | Dialogs | Dialogs collect option choices, confirmations, single-line input, or multiline edits. Notifications report information, warnings, or errors without waiting for a response. |
| P22.122 | M | D | Timed Dialogs with Countdown | Timed dialogs display a countdown and close at zero. An expired confirmation returns false; an expired selection or text prompt returns no value. |
| P22.123 | M | D | Manual Dismissal with AbortSignal | An abort signal can dismiss a confirmation. When the confirmation returns false, the signal’s state distinguishes a timer-triggered dismissal from user cancellation. |
| P22.124 | M | D | Program Status Kind | Supporting terminals show the first title line while a dialog blocks. Confirmations default to permission and selections or text prompts to question; blockedKind overrides that category. |
| P22.125 | M | D | Widgets, Status, and Footer | Footer statuses persist until cleared. Widgets default to the space above the editor, custom footers replace the built-in footer, and streaming indicators display frames without adding colors. |
| P22.126 | M | D | Autocomplete Providers | Custom providers can suggest matches for their own triggers while delegating other completions. The issue example filters preloaded issues locally and requires GitHub CLI and a repository checkout. |
| P22.127 | M | D | Custom Components | A custom component temporarily takes the editor’s place. Its completion callback closes it and returns a value; the component factory may finish asynchronously. |
| P22.128 | M | D | Overlay Mode (Experimental) | Experimental overlays leave underlying content visible. Hiding an overlay does not complete the interaction; a visible, focused overlay can regain input after another custom screen closes. |
| P22.129 | M | D | Custom Editor | A replacement editor based on CustomEditor preserves application shortcuts by forwarding unhandled keys. Working status stays in a separate row unless the editor opts into a border spinner. |
| P22.130 | M | D | Message and Entry Rendering | Message renderers match a custom type and can display expandable details. Custom messages participate in model context, whereas rendered entries stay in the terminal interface. |
| P22.131 | M | D | Theme Colors | Every renderer receives theme colors and text styles. Syntax highlighting returns one string per line, but a file path does not always identify the language. |
| P22.132 | M | D | Error Handling | Extension failures are logged without stopping the agent. Tool-call handler failures block the tool; user-shell handler failures block the command rather than running it locally. |
| P22.133 | M | D | Mode Behavior | Terminal and RPC modes support dialogs and notifications, but only terminal mode renders custom components. JSON mode ignores UI calls; print mode cannot prompt. |
| P22.134 | M | D | Examples Reference | The examples include tools registered after startup, a to-do list that tracks state by session branch, and a tic-tac-toe tool whose calls must run sequentially. |

<a id="p23"></a>
## P23 · Custom Providers

[Source](https://docs.pi.dev/latest/custom-provider) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P23.001 | M | D | Opening — Custom Providers | Provider extensions run inside Pi and can inspect credentials, prompts, and responses; supported APIs can use static configuration without loading extension code. |
| P23.002 | M | D | Choose the smallest integration | Static configuration covers catalog and endpoint changes. Dynamic discovery, interactive login, and unsupported protocols use provider extensions subject to Pi’s ordinary extension lifecycle. |
| P23.003 | M | D | Register a provider | Startup model selection waits for asynchronous extension factories. Static overrides layer over native providers, whereas a legacy model list replaces the catalog across all operations. |
| P23.004 | M | D | Redirect an existing provider | For a gateway that preserves the upstream protocol, endpoint and header overrides retain built-in authentication, models, and compatibility settings; supplying a catalog replaces the original. |
| P23.005 | M | D | Register a compatible endpoint | Static configuration can describe a compatible endpoint and the models it actually serves; executable registration supports runtime discovery, custom authentication, or shared extension logic. |
| P23.006 | M | D | Register mixed-operation models | Image and classifier models use handlers keyed by API. Model endpoints override the provider endpoint, and identical IDs in different operations retain separate headers. |
| P23.007 | M | D | Provide authentication | Static keys may come from literals, environment variables, or command output. Pi stores credentials returned by OAuth login; providers must respect cancellation during network requests. |
| P23.008 | M | D | Supply and refresh models | Native refresh publishes provider-owned state for synchronous catalog reads; legacy refresh returns a replacement list. Persistence is optional, allowing live catalogs to remain in memory. |
| P23.009 | M | D | Reuse a supported streaming API | Providers with matching protocols can customize authentication and discovery while delegating conversion and streaming to Pi, retaining built-in tool handling, cancellation, and usage accounting. |
| P23.010 | M | D | Implement custom streaming | Custom streams update content blocks before exposing them and close after one terminal event. Setup errors may precede the start event; request instrumentation remains mandatory. |
| P23.011 | M | D | Report failures and usage | Successful responses report token usage and cost. Recognized context overflow can trigger compaction and retry; rate limits and transient failures retain normal retry handling. |
| P23.012 | M | D | Test the integration | Built-in provider tests define expected behavior for cases including partial streams, cancellation, and cross-provider handoff. Changes to discovered extensions require reloading in active sessions. |

<a id="p24"></a>
## P24 · Virtual Models

[Source](https://docs.pi.dev/latest/virtual-models) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P24.001 | M | D | Opening — Virtual Models | A single virtual selection can route each request to a different physical model based on task, cost, or conversation state, regardless of its listing provider. |
| P24.002 | M | D | Selection and dispatch | Pi records the virtual selection separately from the physical model and level that answered. If the selection is unavailable on resume, the last responding model takes over. |
| P24.003 | M | D | Register a virtual model | Registration replaces a virtual model with the same provider and ID. An existing physical ID is ineligible, but a later catalog collision hides the physical model. |
| P24.004 | M | D | Route requests | Each request needs a physical catalog model with provider credentials. Pi limits the thinking level to what that model supports; a virtual destination produces an error. |
| P24.005 | M | D | Keep routing state | Pi saves JSON-serializable routing state per branch before dispatch, so it survives request failure and compaction. Direct requests neither receive nor update it. |

<a id="p25"></a>
## P25 · Terminal UI

[Source](https://docs.pi.dev/latest/tui) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P25.001 | M | D | Opening — Terminal UI | Pi provides built-in dialogs and widgets; custom components cover interactions that need their own rendering, input handling, focus, layout, or lifecycle. |
| P25.002 | M | D | Choose an integration point | Widgets persist near the editor, while custom screens temporarily take input. Both use Pi’s existing renderer rather than a separate terminal renderer. |
| P25.003 | M | D | Understand the component model | Parents skip rereading an unchanged line array. Changed output therefore needs a new array, with each line fitting the available width in visible columns. |
| P25.004 | M | D | Compose built-in components | Built-in components cover layout, editing, and selection. ScrollView confines scrolling to a bounded viewport, while MouseRegion adds pointer handling around a child. |
| P25.005 | M | D | Handle keyboard input and focus | Pi positions the hardware cursor from a marker. If a container fails to pass focus to its editor, input-method candidate windows can appear misplaced. |
| P25.006 | M | D | Handle mouse input | Fullscreen mode sends mouse events to components; unhandled wheel input scrolls the nearest scroll view. Regular mode leaves mouse handling to the terminal. |
| P25.007 | M | D | Use custom screens and overlays | A custom screen temporarily controls the interactive area; the pending interaction resolves when the component invokes its completion callback. |
| P25.008 | M | D | Build a minimal custom screen | The example picker returns the selected environment or no value on cancellation. Waiting status is opt-in; a blocking overlay retains that status even while hidden. |
| P25.009 | M | D | Apply themes correctly | Pi adapts theme colors to terminal capabilities. Theme changes clear render caches but cannot recolor styled strings already stored in component state. |
| P25.010 | M | D | Keep rendering responsive | Rendering shares the interactive path. Expensive layout and highlighting can be cached by width and content, but invalidation must clear those cached results. |
| P25.011 | - | N | Examples and source | This index points to examples of cancellable UI, editor replacement, widget placement, and animated overlays, plus public exports; it adds no behavioral contract. |

<a id="p26"></a>
## P26 · CLI Integration

[Source](https://docs.pi.dev/latest/cli-integration) · 7 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P26.001 | M | D | Opening — CLI Integration | Pi defaults to an interactive terminal unless input or output is redirected. Its four CLI modes share one agent; the SDK embeds that agent in-process. |
| P26.002 | M | D | Choose a mode | Interactive mode lasts until the user exits; print and JSON each serve one run, while RPC stays available. Session persistence is independent of mode. |
| P26.003 | M | D | Print to stdout | Print mode exposes final text without progress events. Token-limit truncation preserves partial text on stdout, adds a warning on stderr, and yields a nonzero exit status. |
| P26.004 | M | D | Stream JSON events | JSON mode streams newline-delimited events for prompts supplied at startup. A failed or aborted response appears in the stream without necessarily changing the exit status. |
| P26.005 | M | D | Control Pi with RPC | RPC keeps Pi available for further commands. A successful prompt reply can mean the prompt was queued; the agent_settled event signals completion of automatic work. |
| P26.006 | M | D | Fork and rebrand Pi | In a fork, piConfig fields name and configDir affect branding, configuration paths, and derived environment variable names. The separate bin field sets the executable name. |
| P26.007 | - | N | Examples and references | Indexes client and extension examples alongside CLI, event stream, RPC, and SDK references; it introduces no additional interface behavior. |

<a id="p27"></a>
## P27 · SDK

[Source](https://docs.pi.dev/latest/sdk) · 8 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P27.001 | M | D | Opening — SDK | The TypeScript SDK runs Pi inside Node.js or Bun, using workspace resources and configured credentials by default. A prompt resolves when its run finishes. |
| P27.002 | M | D | Session lifecycle | Each session manages one conversation. Its read-only system prompt reflects pending changes, and Pi reports tool changes to the model before the next request. |
| P27.003 | P | D | Session storage | The manager rebuilds context from the active branch with compaction, preserving other branches. Editing live messages does not replace saved history; subscriptions do not transfer between sessions. |
| P27.004 | M | D | Prompting | Overlapping prompts require an explicit choice or are rejected: steering takes effect after the current turn and its tool calls; follow-up waits for the run to finish. |
| P27.005 | M | D | Subscribing to events | message_end carries the final message. Automatic retries or queued work can follow agent_end; agent_settled signals that Pi will not continue on its own. |
| P27.006 | M | D | Configuring a session | Hosts can replace the default model runtime, storage, resource loader and tools. Unlike the CLI, SDK sessions omit codemode, tool search and MCP unless explicitly added. |
| P27.007 | - | N | Examples | The table indexes examples by task, including session restoration, model selection and resource discovery; it introduces no additional SDK behavior. |
| P27.008 | - | N | Resources | This directory points to references for providers, settings, transcript formats, resource loading and CLI alternatives; it defines no new integration requirements. |

<a id="p28"></a>
## P28 · Command Line

[Source](https://docs.pi.dev/latest/cli) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P28.001 | M | D | Opening — Command Line | Command help reflects the installed Pi version; top-level help covers built-in options and those registered by extensions loaded for that invocation. |
| P28.002 | M | D | Invocation and output | Pi normally opens its UI when both streams are terminals. Redirecting either selects print mode unless JSON or RPC is selected. |
| P28.003 | M | D | Models | Model lookup accepts exact IDs or fuzzy matches and favors a provider with credentials. A temporary API key does not resolve provider ambiguity. |
| P28.004 | P | D | Sessions | Continuing selects the current directory’s latest session. If an ID matches only sessions from another directory, Pi offers to fork one into the current directory. |
| P28.005 | M | D | Tools | Plain tool names replace the default selection, but leave MCP tools callable unless the list includes an MCP-prefixed entry. Final exclusions also apply to MCP tools. |
| P28.006 | M | D | Enable codemode | Codemode can supplement default tools for one invocation or persist through settings. Parallel tool calls and output filtering do not require MCP. |
| P28.007 | M | D | How codemode works | Codemode executes scripts inside a QuickJS sandbox, where scripts call other tools through a dedicated API. |
| P28.008 | M | D | Tool search | Tool search is initially disabled. When enabled, it ranks undeclared tools; matches become available on the next model call and remain declared on that branch. |
| P28.009 | M | D | Resources | Disabling resource discovery still permits explicitly named extensions, skills, templates and themes. Relative resource paths resolve against the current working directory for that process. |
| P28.010 | M | D | Prompts and process | Pi can replace or extend the system prompt. Project trust overrides last only for the current process; offline mode suppresses automatic network activity, including catalog refreshes. |
| P28.011 | M | D | Package commands | The installer accepts a scoped npm package as its source; package filtering and project scope are documented separately. |
| P28.012 | M | D | Common tasks | Package removal deletes the package and its settings entry. Installation, removal and resource configuration use global settings unless project scope is selected. |
| P28.013 | M | D | Update Pi or packages | An untargeted update applies to Pi itself. If another package manager supplies Pi, the built-in updater can still update packages and model catalogs. |
| P28.014 | M | D | Custom update command | Pi invokes a custom updater only for a newer release. The environment value splits at spaces; the settings array preserves spaces within individual arguments. |
| P28.015 | M | D | Aliases and command options | Uninstall and remove are equivalent, and update aliases distinguish Pi from an individual package. Project trust overrides apply only to the current command. |
| P28.016 | M | D | Credential commands | Provider login requires an interactive terminal but starts no session. Logout leaves environment and model configuration intact; credential-printing operations send secrets to standard output. |
| P28.017 | M | D | MCP commands | Adding an MCP server saves configuration without connecting. Listing contacts every enabled server; removing a server leaves its stored OAuth credentials intact. |

<a id="p29"></a>
## P29 · Codemode

[Source](https://docs.pi.dev/latest/codemode) · 9 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P29.001 | M | D | Opening — Codemode | Codemode scripts can call tools in parallel, run non-LLM models and filter results. The model sees only what the script outputs. |
| P29.002 | M | D | Scripts | QuickJS runs raw asynchronous JavaScript without direct access to files, networks or timers. A failed script retains partial output and does not reverse completed tool calls. |
| P29.003 | M | D | Globals | Globals support tool discovery, model access and output. Image output accepts embedded PNG, JPEG, GIF or WebP data, saves a temporary copy and rejects remote links. |
| P29.004 | M | D | Call tools | Each tool takes one argument object, but results vary by tool. Terminal results include nonzero exit codes; blocked calls and invalid arguments raise errors. |
| P29.005 | M | D | Store values | Only successful scripts commit JSON values. Values survive session resumption, but each branch sees only writes along its own history. |
| P29.006 | M | D | Models | Session credentials support classifier and image requests, with at most four running concurrently per script. The catalog also lists chat models, which scripts cannot run. |
| P29.007 | M | D | Classify | One classifier call per feedback item can return both sentiment and urgency, keyed by question ID. Only image-capable classifiers can also assess screenshots. |
| P29.008 | M | D | Generate images | Image models accept text and optional reference images. The size field requests a resolution tier rather than exact pixel dimensions; supported values depend on the model. |
| P29.009 | M | D | Limits | Each script has 256 MB of memory. By default, two workers serve all sessions in a process; cancellation frees a slot only when the worker exits. |

<a id="p30"></a>
## P30 · Slash commands

[Source](https://docs.pi.dev/latest/slash-commands) · 6 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P30.001 | M | D | Opening — Slash commands | The terminal editor’s searchable menu reflects the commands loaded for that session; extensions, templates, and skills can add entries beyond the documented built-ins. |
| P30.002 | M | D | Models and settings | Pi manages provider authentication, model selection, and thinking levels. Interactive cycling uses a configurable model list; llama.cpp model management applies to the configured router. |
| P30.003 | P | D | Sessions and context | Forking starts a session at an earlier user message; cloning duplicates it at the current position. JSONL import retains the session identifier and working directory. |
| P30.004 | M | D | Export and share | Pi exports sessions as HTML or JSONL; sharing uploads the session and returns a viewer link. Either can expose credentials recorded during the conversation. |
| P30.005 | M | D | Runtime and project | Project trust decisions persist across Pi processes. Runtime controls manage MCP server connections and exposure, while reloading refreshes project resources, context files, and keybindings. |
| P30.006 | M | D | Commands added by resources | Extensions define command arguments and completions; templates supply command names, and skill commands appear only when enabled. Reloading picks up changes to discovered resources. |

<a id="p31"></a>
## P31 · Settings Reference

[Source](https://docs.pi.dev/latest/settings) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P31.001 | M | D | Opening — Settings Reference | Project values take precedence over agent-directory values, except that resource lists combine entries from both. The settings schema supports editor validation and completion. |
| P31.002 | M | D | Model and thinking | By default, cache warming can continue for 30 minutes between runs, but requires a model-declared cache lifetime and estimated cache-miss savings of at least $0.05. |
| P31.003 | M | D | Interaction | Pi delivers queued steering and follow-up messages individually by default. The fallback trust policy prompts by default and is configurable only in agent-directory settings. |
| P31.004 | M | D | Tools | Plain tool names replace the inherited startup selection; additions and removals alone modify it. Reload enables newly listed tools but does not disable newly unlisted ones. |
| P31.005 | M | D | Sessions and context | Automatic sharing uses Radius when authenticated and a GitHub gist otherwise. Explicit Radius selection requires authentication and does not fall back to a gist. |
| P31.006 | P | D | Compaction | By default, compaction starts below 16,384 free tokens and leaves the latest 20,000 tokens unsummarized. Exact model matches override each token setting independently. |
| P31.007 | M | D | Branch summaries | Pi reserves 16,384 tokens by default for branch-history summaries. Suppressing the prompt makes no summary the default outcome. |
| P31.008 | M | D | Terminal and display | Fullscreen wheel scrolling defaults to one line per event in local macOS terminals; elsewhere, including SSH sessions, fast spins can reach six lines per event. |
| P31.009 | M | D | Network and retries | Pi defaults to at most three agent-level retries for transient failures. Provider retries default to zero because they can delay Pi’s handling of quota errors. |
| P31.010 | M | D | Shell | Pi supports a custom shell and a prefix for every shell command. Only agent-directory settings can customize self-updates, and the environment override takes precedence. |
| P31.011 | M | D | Resources | Pi combines resources from both settings levels, resolving relative paths against the agent directory or the project’s .pi directory. Project selections take precedence for built-in extensions. |
| P31.012 | M | D | Updates and warnings | Analytics sharing defaults to off and currently applies only to experimental first-run setup. Pi warns by default when Anthropic subscription authentication could incur extra charges. |

<a id="p32"></a>
## P32 · Models Configuration

[Source](https://docs.pi.dev/latest/models-configuration) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P32.001 | M | D | Opening — Models Configuration | The optional $schema field identifies the models.json schema so editors can validate entries and suggest completions. |
| P32.002 | M | D | Providers | Pi updates a built-in provider when its ID matches. A new provider needs a baseUrl and an api specified on the provider or model. |
| P32.003 | M | D | Models | Pi adds models by ID, replacing any existing match. For tiered pricing, the highest input threshold exceeded determines rates for the entire request. |
| P32.004 | M | D | Model overrides | Pi ignores unknown modelOverrides IDs. For recognized built-in or extension models, it merges object properties individually and replaces other values. |
| P32.005 | M | D | Input limits | When a resize profile is configured, Pi applies it before a new image enters conversation history. The image byte limit covers the base64-encoded payload; the request byte limit covers the entire serialized provider request. |
| P32.006 | M | D | Compatibility | The compat field records verified departures from standard API behavior. Applicable settings depend on the API, and model settings take precedence individually over provider settings. |
| P32.007 | M | D | openai-completions | For OpenAI completions, Pi expects a finish reason by default. With supportsFinishReason disabled, it infers a stop or tool call when streaming ends. |
| P32.008 | M | D | openai-responses | For Responses APIs, sessionAffinityFormat changes headers without affecting the prompt cache key. Pi sends that key whenever caching is active unless promptCacheKeyMode disables it. |
| P32.009 | M | D | anthropic-messages | Anthropic message threads let Pi continue a session by sending only new messages. Thread support defaults on for Anthropic’s own endpoint and off elsewhere. |
| P32.010 | M | D | bedrock-converse-stream | Bedrock replays earlier assistant reasoning by default. Pi’s catalog disables replay for Kimi K3 because those models fail when Converse receives prior reasoning blocks. |
| P32.011 | M | D | mistral-conversations | For Mistral conversations, Pi merges later system messages into the initial one unless the model supports them separately. Strict function schemas are off by default. |
| P32.012 | M | D | google-generative-ai | For Google and Vertex, Pi defaults to validated function calling only when the model ID indicates Gemini 3 or later; supportsStrictMode can override that choice. |
| P32.013 | M | D | typesafe-system-one | Classifier models read imageInput from provider settings, not model overrides. Clef accepts at most four images; OpenRouter expects image parts before the state and silently drops assets. |

<a id="p33"></a>
## P33 · Environment Variables

[Source](https://docs.pi.dev/latest/environment-variables) · 5 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P33.001 | M | D | Opening — Environment Variables | Environment variables configure Pi, identify it as the launcher to child processes, and supply session details to model-callable shell tools. Provider credentials are documented separately. |
| P33.002 | M | D | Process Marker | CLI and RPC launches set the inheritable AI_AGENT and PI_CODING_AGENT markers. Neither identifies a session, and SDK embedding does not set them automatically. |
| P33.003 | M | D | Shell Tool Session Environment | Each model-callable shell command receives current session details, reasoning level, and Pi’s selected provider and model, not a router’s internal choice. User-entered commands lack this injection. |
| P33.004 | M | D | Custom Shell Tools | Registered custom shell tools receive session metadata before the spawn hook runs by default. Disabling exposeSessionEnvironment also removes inherited metadata from a parent session. |
| P33.005 | M | D | Pi Process Configuration | PI_OFFLINE suppresses both startup version checks and model catalog refreshes; PI_SKIP_VERSION_CHECK suppresses only interactive startup version checks. The default two-worker codemode limit spans all sessions per process. |

<a id="p34"></a>
## P34 · Keybindings Reference

[Source](https://docs.pi.dev/latest/keybindings) · 15 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P34.001 | M | D | Opening — Keybindings Reference | User settings can rebind named actions or assign shortcuts to unbound actions. Pi’s shortcut listing shows the active editor and application bindings. |
| P34.002 | M | D | Assign keybindings | Each action accepts one shortcut or a list in the agent directory’s keybindings file. Entries replace defaults, empty lists disable bindings, and reloading applies changes. |
| P34.003 | M | D | Key syntax | Bindings can combine Control, Shift, Alt and Super with a supported key. Super requires a terminal that reports it as a distinct modifier. |
| P34.004 | - | N | Actions | Groups the action tables for the terminal interface and application; the heading defines no bindings or behavior. |
| P34.005 | - | N | Terminal UI | Groups terminal interface actions for navigation, editing, selection and fullscreen use without defining any shortcuts itself. |
| P34.006 | M | D | Cursor movement | Up and Down browse history at editor boundaries. Dedicated history actions work at any cursor position and override application shortcuts on the same keys. |
| P34.007 | M | D | Text editing | The editor deletes characters, words or text to a line boundary. Pasting the latest deletion allows cycling through earlier deletions; undo shortcuts vary by platform. |
| P34.008 | M | D | Input and selection | Enter submits editor input but confirms a list selection. Shift–Enter inserts a newline, while Control–C copies selected text or cancels list selection. |
| P34.009 | M | D | Fullscreen | Fullscreen transcript shortcuts override conflicting editor bindings. Focused overlays and lists receive scrolling and prompt jumps instead, but transcript search remains available. |
| P34.010 | M | D | Application | Pi supports background suspension in WSL. Native Windows has no default suspend binding, and a manually assigned shortcut displays a status message instead. |
| P34.011 | M | D | Sessions | Starting, forking, resuming and opening the session tree have no default shortcuts. The session picker has a deletion shortcut that works only with an empty query. |
| P34.012 | M | D | Models and Thinking | Pi cycles models and thinking levels. Control–S saves the default model, scoped model configuration or thinking level according to context; collapsing thinking blocks changes their display. |
| P34.013 | M | D | Display and Message Queue | Follow-ups can be queued and restored for editing. Copy targets the tree selection, a fullscreen selection when automatic copying is off, the sign-in link or the latest reply. |
| P34.014 | M | D | Tree Navigation | Tree shortcuts fold or unfold branch segments, or jump between segment boundaries. Filters can hide tool results or show only user messages or labeled entries. |
| P34.015 | M | D | Scoped Models Selector | In the scoped model selector, bulk enable and clear affect only search matches during a search. Separate shortcuts toggle a provider’s models or change cycling order. |

<a id="p35"></a>
## P35 · Providers

[Source](https://docs.pi.dev/latest/providers) · 12 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P35.001 | M | D | Opening — Providers | Pi shows which sign-in methods each provider supports. Most accept OAuth, an API key, or both; Bedrock and Vertex AI also accept ambient cloud credentials. |
| P35.002 | M | D | Authenticate interactively | Pi stores interactive sign-in credentials in auth.json. Signing out removes that entry but leaves environment variables, models.json credentials, and the provider-side credential unchanged. |
| P35.003 | M | D | Use an API key from the environment | Pi reads provider-specific environment variables at startup. Without a key or token, Anthropic federation requires rule and organization IDs plus a current identity-token file for refresh. |
| P35.004 | M | D | Load an API key from a command | Pi resolves a command-backed key on first use and caches its output for the process lifetime. Empty output, timeout, or unsuccessful exit leaves the key unresolved. |
| P35.005 | M | D | Provider Specific Config | A stored API-key credential can include an env field whose values override matching process environment variables for that provider only. |
| P35.006 | M | D | Radius | Pi caches Radius model metadata for offline startup. A custom gateway supplies its own catalog rather than inheriting models from the public gateway. |
| P35.007 | M | D | OpenRouter | Pi filters OpenRouter chat listings by key, not image or decision listings. If the user-catalog endpoint is absent or rejects the key, Pi lists all models. |
| P35.008 | M | D | Azure OpenAI | The azure provider uses Responses for OpenAI models and Chat Completions for Foundry models. Model IDs double as deployment names unless a mapping overrides them. |
| P35.009 | M | D | Amazon Bedrock | Bedrock accepts a bearer token or AWS credentials, including profiles, task credentials, and web identity. Temporary IAM credentials also require a session token. |
| P35.010 | M | D | Cloudflare AI Gateway | Pi needs a token and both account and gateway IDs to reach Cloudflare AI Gateway. Upstream access separately uses unified billing, gateway-held credentials, or an authorization header. |
| P35.011 | M | D | Cloudflare Workers AI | Workers AI requires both a token and an account ID. Pi accepts the account ID from the process environment or the stored credential’s env field. |
| P35.012 | M | D | Google Vertex AI | Vertex AI accepts a Google Cloud API key. Application Default Credentials and service-account key files both require a project and location. |

<a id="p36"></a>
## P36 · Subscriptions

[Source](https://docs.pi.dev/latest/subscriptions) · 13 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P36.001 | M | D | Opening — Subscriptions | Pi connects to existing subscriptions through account sign-in or a plan key, depending on the provider. Usage counts toward the subscription limit. |
| P36.002 | M | D | Sign in with your account | Pi stores sign-in credentials in auth.json and renews them while the provider permits it. Signing out removes the local credential without revoking provider access. |
| P36.003 | M | D | Use the plan's API key | Pi stores the subscription key in auth.json. When a provider issues separate keys for subscription and metered usage, Pi needs the subscription key. |
| P36.004 | M | D | Supported subscriptions | Kimi Code supports both sign-in and plan keys; the other listed subscriptions support one method each. Providers determine API eligibility, model access and allowances. |
| P36.005 | M | D | ChatGPT plan | ChatGPT sign-in offers API models except Decision models on Go, Plus, Pro and Business. Codex sign-in uses the plan’s Codex allowance; Business workspaces have separate limits. |
| P36.006 | M | D | GitHub Copilot | Pi displays a GitHub sign-in code and defaults to public GitHub unless an Enterprise domain is supplied. Model availability follows the Copilot subscription. |
| P36.007 | M | D | Kimi Code | Pi supports Kimi Code sign-in by confirmation code or membership API key. It accepts the key through login or the KIMI_API_KEY environment variable. |
| P36.008 | M | D | Meta Muse | Pi displays a code for Meta account sign-in. Meta does not support automatic renewal, so Pi requests another sign-in when access expires. |
| P36.009 | M | D | SuperGrok or X Premium | Pi connects SuperGrok and X Premium subscriptions by displaying a sign-in code for confirmation on xAI’s site. |
| P36.010 | M | D | OpenCode Go | Pi accepts an OpenCode Go key through login or OPENCODE_API_KEY. OpenCode Zen uses the same variable but bills by usage rather than subscription. |
| P36.011 | M | D | Z.AI GLM Coding Plan | The GLM Coding Plan requires a subscription key rather than a metered key. Global and China services use distinct provider IDs and key variables. |
| P36.012 | M | D | Qwen Token Plan | Qwen requires a Token Plan key rather than a metered key. Personal versus Team edition and China versus international purchase determine the provider ID and key variable. |
| P36.013 | M | D | Xiaomi MiMo Token Plan | Xiaomi MiMo accepts individual or team plan keys, not metered keys. The provider must match the plan endpoint’s region: Europe, Singapore or China. |

<a id="p37"></a>
## P37 · Session File Format

[Source](https://docs.pi.dev/latest/session-format) · 23 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P37.001 | P | D | Opening — Session File Format | Each JSONL line holds one typed object. Parent links organize entries into a tree, so branches can share a session file. |
| P37.002 | P | D | File Location | Pi drops the path’s leading separator and converts remaining separators and colons to hyphens. Filenames combine a timestamp with a session ID, normally a UUID. |
| P37.003 | M | D | Deleting Sessions | Removing the JSONL file deletes the session. Interactive deletion requires confirmation, and Pi uses the trash utility when available. |
| P37.004 | M | D | Session Version | Pi upgrades older sessions to version 3 on load. Version 2 introduced parent links; version 3 renamed the hookMessage role to custom. |
| P37.005 | - | N | Source Files | This index locates session management and message definitions in the source tree and installed packages; it adds no format requirements. |
| P37.006 | M | D | Messages | A message entry wraps an AgentMessage. The outer timestamp uses ISO 8601, while the message timestamp counts milliseconds since the Unix epoch. |
| P37.007 | P | D | Entry Base | Non-header entries carry a type, timestamp, ID and parentId. A null parentId marks a root; IDs are usually eight hexadecimal characters, sometimes full UUIDs. |
| P37.008 | - | N | Entry Types | This heading groups the header and individual entry descriptions that follow; it defines no fields or behavior itself. |
| P37.009 | M | D | SessionHeader | The first line holds session metadata, including the session ID, version and working directory. It is not a tree node; parentSession identifies a source file. |
| P37.010 | M | D | SessionMessageEntry | The first request records the prompt sections and tools in a system message. Replaying later section edits and tool changes reconstructs current state without a separate record. |
| P37.011 | M | D | ModelChangeEntry | The latest model change identifies the selected model, which can be virtual. Each assistant message identifies the physical model that produced the response. |
| P37.012 | M | D | ThinkingLevelChangeEntry | When the user changes the reasoning setting, Pi records the newly selected level in the thinkingLevel field. |
| P37.013 | M | D | UsageEntry | Usage entries count toward session token and cost totals but do not enter model context. Pi hides them from the conversation tree. Unknown operation kinds still count as usage. |
| P37.014 | P | D | CompactionEntry | Compaction substitutes a summary for older context. The required firstKeptEntryId marks where retention begins; the compaction entry’s own ID means no earlier entries survive in context. |
| P37.015 | M | D | ContextEditEntry | The latest edit on the active branch can omit a message or replace its content in future context without altering history, display, exports or accounting. |
| P37.016 | M | D | BranchSummaryEntry | A branch summary captures the path left behind. Its fromId identifies the former leaf, while parentId marks where the new branch continues. |
| P37.017 | M | D | CustomEntry | Pi persists extension state, including virtual model router state, in entries identified by customType. Interactive renderers can display them without adding them to model context. |
| P37.018 | M | D | CustomMessageEntry | Extension message content enters model context even when display hides it in the terminal interface. Optional details remain outside model context. |
| P37.019 | M | D | LabelEntry | A label bookmarks the entry identified by targetId. An undefined label value clears that bookmark. |
| P37.020 | M | D | SessionInfoEntry | Session metadata can hold a display name. When present, the session selector shows that name in place of the first message. |
| P37.021 | P | D | Tree Structure | The leaf marks the current position. Branching adds a child to an earlier entry, while resetting the leaf lets a later entry start a separate tree. |
| P37.022 | P | D | Context Building | On the active path, the latest compaction supplies a system checkpoint and summary alongside retained entries. Each target’s latest edit affects model-visible content without altering stored entries. |
| P37.023 | M | D | Parsing Example | The example parses one record per line and displays fields by type, including branch origins and usage totals. It reports version 1 when the session version is absent. |

<a id="p38"></a>
## P38 · Compaction Reference

[Source](https://docs.pi.dev/latest/compaction) · 23 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P38.001 | - | N | Opening — Compaction Reference | Maps the reference topics to implementation files and type definitions, and points to separate workflow documentation without specifying behavior. |
| P38.002 | P | D | Overview | Compaction condenses older messages; branch summaries carry context across navigation. Neither type of summary request writes to the prompt cache. |
| P38.003 | - | N | Compaction | Groups the trigger, recovery, message-boundary, and record-format sections for compaction without adding a separate rule. |
| P38.004 | P | D | When It Triggers | Automatic compaction starts when projected context exceeds the window minus a configurable reserve, normally 16,384 tokens. That reserve does not cap summary length. |
| P38.005 | P | D | How It Works | Pi rebuilds context from a summary and recent messages, targeting 20,000 retained tokens by default. Later passes normally resume at the previous retention boundary. |
| P38.006 | M | D | Overflow and Length Recovery Ordering | Turn and run completion events see the original attempt before recovery edits. If compaction fails or is cancelled, omissions persist without an internal retry. |
| P38.007 | M | D | Split user-message spans | Pi normally cuts at user messages. If one span exceeds the retention budget, it cuts at an assistant message and merges separate history and prefix summaries. |
| P38.008 | M | D | Cut Point Rules | Pi keeps tool results with their calls. Metadata alone cannot advance the retention boundary, and a replacement affecting the candidate input or summarized prefix blocks advancement. |
| P38.009 | P | D | CompactionEntry Structure | A compaction record stores the summary, retention boundary, and prior token count. Available summary usage counts toward session totals; extension details must be JSON-serializable. |
| P38.010 | - | N | Branch Summarization | Introduces the sections on branch-switch triggers, summary generation, file tracking, and stored records without defining additional behavior. |
| P38.011 | M | D | When It Triggers | When tree navigation switches branches, Pi offers an optional summary of the departing branch to provide context on the destination branch. |
| P38.012 | M | D | How It Works | Pi summarizes departing-branch entries after the deepest shared ancestor, prioritizing newer messages within the token budget, and appends the result at the destination. |
| P38.013 | M | D | Cumulative File Tracking | Pi combines file operations from summarized tool calls with lists from prior default compactions or nested default branch summaries; extension-generated lists do not carry over automatically. |
| P38.014 | M | D | BranchSummaryEntry Structure | A branch summary’s fromId identifies the departure entry. Default details list files read or changed, while extensions may supply different details. |
| P38.015 | M | D | Summary Format | Both formats cover goals, constraints, progress, decisions, and next steps. Only compaction adds a critical-context section; either format can include relevant file lists. |
| P38.016 | M | D | Message Serialization | Pi converts messages to labeled text, omits thinking blocks, and truncates each tool result at 2,000 characters, indicating how many characters were removed. |
| P38.017 | M | D | Custom Summarization via Extensions | Extension hooks let extensions intercept and customize both compaction and branch summarization, rather than limiting customization to one summary type. |
| P38.018 | M | D | session_before_compact | Before manual or automatic compaction, extensions receive the trigger reason, retry intent, and prepared context. They can cancel compaction or supply a replacement summary. |
| P38.019 | M | D | Converting Messages to Text | The example converts prepared messages into labeled text for another model, then returns its summary and usage alongside the original retention boundary and pre-compaction token count. |
| P38.020 | M | D | session_compact_failed | Manual and automatic compaction failures emit a telemetry event distinguishing cancellation from other failures. Only non-abort failures include an error message. |
| P38.021 | M | D | session_before_tree | The hook runs before every tree navigation and can cancel the move. A custom summary takes effect only if the user requested one. |
| P38.022 | P | D | Settings | By default, automatic compaction starts below 16,384 free tokens and leaves the most recent 20,000 tokens unsummarized. Disabling it still permits manual compaction. |
| P38.023 | M | D | Per-model overrides | Token budgets match provider/model identifiers exactly, including case. Each omitted budget inherits independently; invalid values raise errors rather than triggering fallback. Enablement stays global. |

<a id="p39"></a>
## P39 · JSON Event Stream

[Source](https://docs.pi.dev/latest/json) · 14 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P39.001 | M | D | Opening — JSON Event Stream | JSON mode emits a header and session events, then exits when the prompts finish. RPC shares the event format but stays open and omits the header. |
| P39.002 | M | D | Framing and process I/O | Only LF terminates stdout records; Unicode separators can occur inside strings. Diagnostics go to stderr, and a full stdout pipe can stall Pi. |
| P39.003 | M | D | Session header | The first JSON record identifies the session, format version, timestamp and working directory. RPC exposes the session ID and file through a state query instead. |
| P39.004 | M | D | Event sequence | agent_end closes one run, but retries or queued work may follow. Only agent_settled marks the end of automatic work for that session run. |
| P39.005 | M | D | Agent and turn events | turn_end covers one assistant response and its resulting tool calls and results. At session settlement, the aborted field distinguishes an abort from other endings. |
| P39.006 | M | D | Message events | Start and end events carry the message. Intermediate updates describe individual assistant content blocks; the end event supplies the definitive message. |
| P39.007 | M | D | Reconstruct streaming messages | Wire updates identify blocks by contentIndex and omit cumulative snapshots. Completed blocks supersede assembled deltas; the final message supersedes the entire reconstruction. |
| P39.008 | M | D | Tool execution events | toolCallId links execution events. Each tool determines whether partial results replace or extend earlier ones; durationMs is absent if the tool never ran. |
| P39.009 | M | D | Queue and state events | Queue updates carry both pending queues in full, not just changes. A session name change with no name field means the display name was cleared. |
| P39.010 | M | D | Compaction events | Successful compaction returns a summary; aborts and failures omit the result. The aborted flag distinguishes them, while willRetry signals a prompt retry after overflow recovery. |
| P39.011 | M | D | Retry events | Assistant retries report delay and attempt limits, then success or a final error. Summary retry starts identify their source; only compaction retries include a reason. |
| P39.012 | M | D | RPC-only events | For a direct RPC bash command, RPC streams every output chunk even if the final response is truncated. |
| P39.013 | M | D | TypeScript types | JsonAgentSessionEvent differs from the in-process type only for message_update: wire updates omit cumulative snapshots, and tool-call starts include the call ID and tool name. |
| P39.014 | M | D | Example | The example filters a single run’s stdout to print only completed message records, excluding intermediate updates and discarding stderr diagnostics. |

<a id="p40"></a>
## P40 · RPC Mode

[Source](https://docs.pi.dev/latest/rpc) · 11 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P40.001 | M | D | Opening — RPC Mode | RPC lets hosts control a persistent Pi child process through JSON records; the SDK instead exposes Pi’s API within a Node.js or Bun process. |
| P40.002 | M | D | Start RPC mode | RPC retains CLI settings for the workspace, model, tools and session, but rejects file-reference prompt arguments. Prompts arrive as protocol commands. |
| P40.003 | M | D | Protocol records | Commands arrive on stdin; responses and session events leave on stdout. Extension UI records can travel in either direction for supported interactions. |
| P40.004 | M | D | Correlate commands and responses | Responses echo optional string IDs because completion order can vary. Session events generally omit IDs, but terminal output updates repeat the originating command’s ID when present. |
| P40.005 | M | D | Framing | Only LF delimits JSON objects; a preceding carriage return is optional. Unicode separators remain valid string content, and unread stdout can stall Pi. |
| P40.006 | M | D | Run lifecycle | Prompt success does not indicate completion. A handled prompt starts no run; for an active run, agent_settled marks the end of automatic work. |
| P40.007 | M | D | Errors | Command failures produce one response; malformed JSON yields a parse failure without an ID. Later provider failures and aborts appear in streamed messages and events. |
| P40.008 | M | D | Shutdown | Closing stdin or receiving a termination or hangup signal starts orderly shutdown. Pi waits for pending work, but a second signal forces immediate exit. |
| P40.009 | M | D | Minimal client | The Python client reads binary records at LF boundaries, prints incremental text until the run settles, then closes stdin and waits for Pi to exit. |
| P40.010 | - | N | Reference | This index points to command, event, extension UI, message and session references, plus TypeScript definitions and client implementation. It adds no protocol behavior. |
| P40.011 | - | N | Moved reference anchors | Legacy anchors preserve links to relocated command, event and extension UI documentation without defining any new behavior. |

<a id="p41"></a>
## P41 · RPC Commands

[Source](https://docs.pi.dev/latest/rpc-commands) · 45 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P41.001 | M | D | Opening — RPC Commands | RPC mode reads commands from standard input. Each request and each reply consists of a single JSON object. |
| P41.002 | - | N | Prompting | Groups commands for submitting prompts, managing queued messages, and controlling runs and sessions; the heading defines no behavior. |
| P41.003 | M | D | prompt | During streaming, ordinary prompts require a queue policy. Success means accepted, queued, or handled—not completed. Later failures appear in the stream rather than a second reply. |
| P41.004 | M | D | steer | Steering messages reach the agent after the current turn’s tool calls and before the next model call. A queued disposition does not guarantee continued queue membership. |
| P41.005 | M | D | follow_up | Follow-ups wait until both tool calls and steering messages are exhausted. Pi expands skills and templates but does not accept extension commands as follow-ups. |
| P41.006 | M | D | abort | Pi interrupts the active operation but delays its reply until the session becomes idle. |
| P41.007 | M | D | clear_queue | Clearing the queue removes pending messages and returns their text separately for steering and follow-ups. Aborting alone lets remaining queued messages continue. |
| P41.008 | M | D | new_session | A fresh session can reference a parent. An extension can veto the switch, in which case the successful reply marks it as cancelled. |
| P41.009 | - | N | State | Groups session-state and conversation-history queries without defining a separate operation or response format. |
| P41.010 | M | D | get_state | The session snapshot includes run status, queue modes, and message counts. It omits the model or display name when the corresponding value is unset. |
| P41.011 | M | D | get_messages | The messages field contains the entire conversation as AgentMessage objects rather than just message text. |
| P41.012 | - | N | Model | Groups model selection, cycling, and listing; the heading itself adds no rules for model availability. |
| P41.013 | M | D | set_model | Pi selects a model by provider and model identifier, then returns the complete model object. |
| P41.014 | M | D | cycle_model | Cycling advances to the next available model and reports its full model object, thinking level, and scope indicator. With only one model, the data is null. |
| P41.015 | M | D | get_available_models | The models field lists every configured model as a complete model object, not just an identifier. |
| P41.016 | - | N | Thinking | Groups commands for selecting and inspecting reasoning levels without defining which levels a model supports. |
| P41.017 | M | D | set_thinking_level | The level field selects reasoning effort on compatible models. The xhigh and max settings are available only when the selected model supports them. |
| P41.018 | M | D | cycle_thinking_level | Cycling selects the next available reasoning level and reports it; models without reasoning support return null data. |
| P41.019 | M | D | get_available_thinking_levels | The levels field lists the current model’s supported settings. For models without reasoning support, its only entry is off. |
| P41.020 | - | N | Queue modes | Introduces queue-mode controls but specifies no delivery rule, setting, or default of its own. |
| P41.021 | M | D | set_steering_mode | By default, Pi delivers one steering message per completed assistant turn. Batch mode delivers all pending steering messages after the turn’s tool calls finish. |
| P41.022 | M | D | set_follow_up_mode | When the agent finishes, Pi delivers one pending follow-up by default. Batch mode delivers every pending follow-up at that completion. |
| P41.023 | - | N | Compaction | Groups manual and automatic context compaction; the heading defines no behavior of its own. |
| P41.024 | M | D | compact | Manual compaction summarizes context and accepts optional guidance. The resulting token count is an estimate; custom handlers may omit usage for summary generation. |
| P41.025 | M | D | set_auto_compaction | The enabled field controls whether Pi automatically compacts context as the context window approaches capacity. |
| P41.026 | - | N | Retry | Groups automatic retry settings and retry cancellation without defining a separate retry rule. |
| P41.027 | M | D | set_auto_retry | The enabled field controls automatic retries for temporary failures such as overload, rate limiting, and server errors. |
| P41.028 | M | D | abort_retry | Canceling an active retry ends the pending delay and prevents further attempts in that retry sequence. |
| P41.029 | - | N | Bash | Groups shell execution and cancellation; the heading specifies no additional behavior. |
| P41.030 | M | D | bash | Pi runs shell commands immediately and streams output to the client. Output stays in the session but reaches the model only on the next prompt unless excluded. |
| P41.031 | M | D | abort_bash | Pi can cancel a shell command while it is running and acknowledges the cancellation request. |
| P41.032 | - | N | Session | Groups session statistics, export, switching, branching, and history queries without adding a separate session operation. |
| P41.033 | M | D | get_session_stats | After compaction, the context token count and percentage remain null until an assistant response provides valid usage data. |
| P41.034 | M | D | export_html | Pi exports the session as an HTML file, accepts an optional destination, and returns the resulting file path. |
| P41.035 | M | D | switch_session | Pi loads the specified session file unless an extension cancels the switch. A successful response can still indicate cancellation. |
| P41.036 | M | D | fork | A fork starts at an earlier user message on the active branch and returns that message’s text. An extension can cancel the fork. |
| P41.037 | M | D | clone | Cloning copies the active branch at its current position into a new session. The same extension hook that handles forks can cancel cloning. |
| P41.038 | M | D | get_fork_messages | Pi lists user messages eligible as fork points, returning each message’s entry identifier alongside its text. |
| P41.039 | M | D | get_entries | Entries follow append order, including abandoned branches and pre-compaction history but excluding the header. A stable cursor selects strictly later entries; an unknown cursor fails. |
| P41.040 | M | D | get_tree | Pi returns nested entries and the current leaf identifier. Navigation can produce multiple roots, and entries with broken parent chains also appear as roots. |
| P41.041 | M | D | get_last_assistant_text | Returns the most recent assistant text, skipping tool-only messages and textless messages from aborted or failed turns. Returns null if none exists. |
| P41.042 | M | D | set_session_name | Sets the current session’s display name for session listings. The sessionName field exposes that name, which can also be set at RPC startup. |
| P41.043 | - | N | Discoverable commands | Groups documentation on command discovery without defining any behavior of its own. |
| P41.044 | M | D | get_commands | Lists extension commands, prompt templates, and skills with provenance metadata. Built-in terminal interface commands are excluded because they run only in interactive mode. |
| P41.045 | M | D | Model object | Model commands return the full configured definition, including input types and token limits. Input, output, cache read, and cache write rates use US dollars per million tokens. |

<a id="p42"></a>
## P42 · RPC Extension UI

[Source](https://docs.pi.dev/latest/rpc-extension-ui) · 17 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P42.001 | M | D | Opening — RPC Extension UI | Pi waits for a matching reply to a dialog but not to a display update. Pi handles dialog timeouts without a client timer. |
| P42.002 | M | D | Limitations | RPC reports UI availability despite terminal-only limitations: editor reads return empty text, paste sets text without terminal paste handling, and theme changes fail. |
| P42.003 | M | D | Requests from Pi | Every request carries the extension_ui_request type, a unique id for that request, and a method field naming the UI operation. |
| P42.004 | M | D | select | A list prompt accepts the chosen option as a string or a cancellation. If its timeout in milliseconds expires, Pi resolves it without a value. |
| P42.005 | M | D | confirm | A confirmation prompt can include a title, message, and timeout. The reply carries either a yes-or-no answer or a cancellation. |
| P42.006 | M | D | input | A text prompt can show placeholder text. Its reply carries the user's free-form entry or indicates cancellation. |
| P42.007 | M | D | editor | The multiline editor accepts optional starting text. Its reply carries the edited text or indicates that the user cancelled. |
| P42.008 | M | D | notify | Notifications require no reply. The notifyType field distinguishes informational, warning, and error messages; omitting it selects the informational level. |
| P42.009 | M | D | setStatus | A status update targets one footer entry by key and needs no reply. An omitted or undefined statusText clears only that entry. |
| P42.010 | M | D | setWidget | A keyed widget displays string arrays above the editor by default or below it by request. Missing or undefined widgetLines clears it; RPC ignores component factories. |
| P42.011 | M | D | setTitle | The title field supplies a new label for the terminal window or tab; Pi expects no reply. |
| P42.012 | M | D | set_editor_text | The text field sets the contents of the input editor without requiring a reply from the client. |
| P42.013 | M | D | Responses to Pi | Only dialogs receive responses, and each response must carry the id of the request it answers. |
| P42.014 | M | D | Value response (select, input, editor) | For selection, input, and editor dialogs, the value field carries the chosen option or submitted text alongside the matching request id. |
| P42.015 | M | D | Confirmation response (confirm) | A confirmation reply pairs the request id with the confirmed field, whose boolean value records the user's answer. |
| P42.016 | M | D | Cancellation response (any dialog) | The cancelled flag dismisses any dialog. The extension receives false for confirmation and an undefined result for selection, input, or editing. |
| P42.017 | - | N | Example | Points to a sample client and extension, the request and response type definitions, and general extension guidance without adding protocol requirements. |

<a id="p43"></a>
## P43 · Message Types

[Source](https://docs.pi.dev/latest/message-types) · 18 mapped units.

| Section | Prior | Now | Topic | Finding or boundary |
|---|---|---|---|---|
| P43.001 | M | D | Opening — Message Types | SDK state, lifecycle events, RPC responses and saved session entries share AgentMessage values. Message timestamps use Unix milliseconds; session entries use ISO 8601. |
| P43.002 | - | N | Content blocks | Groups the definitions of content blocks and usage accounting without adding any requirements of its own. |
| P43.003 | M | D | TextContent | A text block stores its string in text; the optional textSignature carries opaque provider metadata. |
| P43.004 | M | D | ImageContent | An image block stores base64-encoded image bytes in data and identifies their media type separately in mimeType. |
| P43.005 | M | D | ThinkingContent | A redacted thinking block may show no text while its opaque thinkingSignature still holds encrypted replay data specific to the provider. |
| P43.006 | M | D | ToolCall | A tool call records its ID, name and arguments. The optional namespace identifies an OpenAI Responses tool namespace; thoughtSignature is provider-specific. |
| P43.007 | M | D | Usage | Assistant messages require usage; tool results may report nested model usage. Output already counts reasoning tokens, and cacheWrite already counts one-hour writes. |
| P43.008 | - | N | Base messages | Groups the definitions of system, user, assistant and tool-result messages without introducing a shared behavior. |
| P43.009 | M | D | SystemMessage | The first system message sets the prompt and tools. Ordered replay applies later additions, replacements or removals to reconstruct the current state. |
| P43.010 | M | D | UserMessage | A user message has a timestamp and accepts content as either a plain string or a sequence of text and image blocks. |
| P43.011 | M | D | AssistantMessage | Pi uses pending only while streaming and never saves pending messages in session JSONL. Completed messages have terminal stop reasons; deferred responses carry retrieval handles. |
| P43.012 | M | D | ToolResultMessage | A tool result links to its originating call and may include bounded records of nested tool calls. Nested model usage counts toward session totals, not main-call usage. |
| P43.013 | M | D | Coding-agent messages | The coding-agent package adds four roles to AgentMessage beyond those available in the base message definitions. |
| P43.014 | M | D | BashExecutionMessage | Direct shell execution produces a separate message, not a model tool result. Pi converts it to user-role text for the next request unless excludeFromContext is true. |
| P43.015 | M | D | CustomMessage | Extension context content reaches the model as a user message regardless of terminal display. The display field controls rendering; details stays out of model requests. |
| P43.016 | M | D | BranchSummaryMessage | Pi builds branch-summary context from a saved branch summary entry. The message carries the summary text and a fromId field that may be null. |
| P43.017 | M | D | CompactionSummaryMessage | Pi builds compaction-summary context from a saved compaction entry; tokensBefore records the token count before compaction alongside the summary text. |
| P43.018 | M | D | AgentMessage union | The coding agent defines eight message roles. Applications can extend the lower-level union through TypeScript declaration merging, so augmented hosts may supply unfamiliar roles. |

