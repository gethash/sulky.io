+++
title = "compare"
description = "How sulky differs from Conductor, Claude Squad, Claude Code, Codex and Grok Build, row by row as their own docs state it, with where the others are ahead and where sulky is different. Every cell carries its source."

[[tools]]
  name = '''Conductor'''
  sub = ''''''
  group = '''mac app'''

[[tools]]
  name = '''Claude Squad'''
  sub = ''''''
  group = '''terminal'''

[[tools]]
  name = '''Claude Code'''
  sub = '''desktop, web, agent view'''
  group = '''the vendors’ own apps'''

[[tools]]
  name = '''Codex'''
  sub = '''ChatGPT app, Codex cloud'''
  group = '''the vendors’ own apps'''

[[tools]]
  name = '''Grok Build'''
  sub = '''(formerly Cursor)'''
  group = '''the vendors’ own apps'''

[[rows]]
  what = '''sessions outlive the app'''
  sulky = '''yes. A shim per session owns the agent and its log, so a daemon restart or an app update ends nothing. A reboot does.'''
  cells = ['''app restart or update: yes. Closed app or Mac: the docs differ (<a href="#note-a">note a</a>). Cloud: yes<sup><a href="#s1">1</a>,<a href="#s2">2</a></sup>''', '''''', '''agent view and cloud: yes. Shutting down stops sessions<sup><a href="#s3">3</a>,<a href="#s4">4</a></sup>''', '''cloud: yes. Local: –<sup><a href="#s5">5</a></sup>''', '''cloud: yes. Local: –<sup><a href="#s6">6</a></sup>''']

[[rows]]
  what = '''agents it runs'''
  sulky = '''Claude Code, Codex, OpenCode, Antigravity over ACP; any other ACP agent by config'''
  cells = ['''Claude Code, Codex, Grok Build’s agent, OpenCode, Muse Code, Antigravity<sup><a href="#s7">7</a></sup>''', '''Claude Code, Codex, Gemini, OpenCode, Amp, Aider; any program by profile<sup><a href="#s8">8</a></sup>''', '''Claude only<sup><a href="#s9">9</a></sup>''', '''Codex only<sup><a href="#s10">10</a></sup>''', '''its own agent; models from several vendors<sup><a href="#s11">11</a></sup>''']

[[rows]]
  what = '''isolation'''
  sulky = '''git worktree per workspace, or the project folder. No sandbox'''
  cells = ['''git worktree. Cloud: a Vercel sandbox. Local: no sandbox<sup><a href="#s12">12</a>,<a href="#s2">2</a>,<a href="#s13">13</a></sup>''', '''git worktree in a tmux session<sup><a href="#s8">8</a></sup>''', '''desktop: a worktree is optional, off by default. Agent view: a worktree by default. Cloud: a managed VM<sup><a href="#s3">3</a>,<a href="#s9">9</a>,<a href="#s4">4</a></sup>''', '''worktree. Cloud: own environment. Local: OS sandbox<sup><a href="#s14">14</a>,<a href="#s5">5</a>,<a href="#s15">15</a></sup>''', '''this Mac, a new worktree or a cloud VM<sup><a href="#s16">16</a>,<a href="#s6">6</a></sup>''']

[[rows]]
  what = '''approval rules'''
  sulky = '''one rule set for all four agents: allow, deny or ask by command, path or tool'''
  cells = ['''a user setting, not a rule set across agents<sup><a href="#s17">17</a></sup>''', '''per agent, in its own pane. Auto-accept flag, experimental<sup><a href="#s8">8</a></sup>''', '''permission modes and allow or deny rules; Claude only<sup><a href="#s9">9</a></sup>''', '''sandbox mode and approval policy; Codex only<sup><a href="#s15">15</a></sup>''', '''run modes: Auto-review, Allowlist, Run Everything; its own agent only<sup><a href="#s18">18</a></sup>''']

[[rows]]
  what = '''one inbox across projects'''
  sulky = '''yes: every project, all four agents. Approvals, finished turns, errors, rate limits'''
  cells = ['''a sidebar of workspaces; it shows which session needs input<sup><a href="#s19">19</a></sup>''', '''one session list in one window<sup><a href="#s8">8</a></sup>''', '''agent view: all projects, grouped Needs input, Working, Completed; Claude only<sup><a href="#s3">3</a></sup>''', '''an inbox for pull request reviews<sup><a href="#s20">20</a></sup>''', '''agents across all projects in one window<sup><a href="#s21">21</a></sup>''']

[[rows]]
  what = '''diff per turn and rewind'''
  sulky = '''diff per turn. Rewind conversation, files or both; restored files go to a new workspace'''
  cells = ['''checkpoints show what changed in each turn<sup><a href="#s22">22</a></sup>''', '''a diff tab per session; commit and pause<sup><a href="#s8">8</a></sup>''', '''a checkpoint per turn; /rewind restores code, conversation or both, in place<sup><a href="#s23">23</a></sup>''', '''a review pane: last turn, branch or unstaged; stage or revert per file or hunk<sup><a href="#s20">20</a></sup>''', '''a diffs view: review and commit<sup><a href="#s21">21</a></sup>''']

[[rows]]
  what = '''hand to the agent’s own CLI and back'''
  sulky = '''yes, all four agents: <span class="code">sulky s handoff</span>, then <span class="code">s reclaim</span>'''
  cells = ['''''', '''the agent is its own CLI in tmux; attach to it<sup><a href="#s8">8</a></sup>''', '''same engine: <span class="code">claude --resume</span>. Cloud to terminal: <span class="code">--teleport</span><sup><a href="#s4">4</a></sup>''', '''local to worktree handoff; to the CLI: –<sup><a href="#s14">14</a></sup>''', '''local and cloud handoff<sup><a href="#s21">21</a></sup>''']

[[rows]]
  what = '''surfaces'''
  sulky = '''Mac app, TUI, CLI; a remote daemon over SSH. No web, no mobile'''
  cells = ['''Mac app, iOS app (experimental remote control), API<sup><a href="#s24">24</a>,<a href="#s25">25</a></sup>''', '''TUI<sup><a href="#s8">8</a></sup>''', '''CLI, desktop, IDE, web, iOS and Android<sup><a href="#s26">26</a>,<a href="#s4">4</a></sup>''', '''desktop, web, iOS, CLI, IDE, Slack<sup><a href="#s10">10</a>,<a href="#s27">27</a>,<a href="#s33">33</a>,<a href="#s34">34</a></sup>''', '''desktop, editor, web, iOS, Slack, a <span class="code">grok</span> terminal UI<sup><a href="#s21">21</a>,<a href="#s28">28</a>,<a href="#s38">38</a></sup>''']

[[rows]]
  what = '''linux'''
  sulky = '''headless only: daemon, CLI and TUI under systemd. No GUI'''
  cells = ['''no<sup><a href="#s29">29</a></sup>''', '''''', '''desktop in beta; CLI<sup><a href="#s30">30</a></sup>''', '''desktop in preview<sup><a href="#s31">31</a></sup>''', '''desktop app<sup><a href="#s28">28</a></sup>''']

[[rows]]
  what = '''pull requests on'''
  sulky = '''GitHub, GitLab, Forgejo. Not Bitbucket or Azure DevOps'''
  cells = ['''GitHub. Cloud: GitHub only<sup><a href="#s2">2</a></sup>''', '''pushes the branch to GitHub; needs <span class="code">gh</span><sup><a href="#s8">8</a></sup>''', '''cloud: GitHub. Other hosts: a local bundle or a self-hosted environment<sup><a href="#s4">4</a></sup>''', '''GitHub; GitLab through a connected account, its code review in preview<sup><a href="#s20">20</a>,<a href="#s5">5</a></sup>''', '''GitHub, GitLab, Bitbucket Cloud, Azure DevOps<sup><a href="#s6">6</a></sup>''']

[[rows]]
  what = '''source license'''
  sulky = '''Apache-2.0'''
  cells = ['''''', '''AGPL-3.0<sup><a href="#s8">8</a></sup>''', '''proprietary, all rights reserved<sup><a href="#s32">32</a></sup>''', '''CLI: Apache-2.0. App and cloud: not open source<sup><a href="#s33">33</a></sup>''', '''''']

[[rows]]
  what = '''account and price'''
  sulky = '''no sulky account or fee; each agent’s own login or API key'''
  cells = ['''free; model usage is not resold. Cloud needs Pro, Teams or Enterprise<sup><a href="#s7">7</a>,<a href="#s2">2</a></sup>''', '''free; your own agent accounts or keys<sup><a href="#s8">8</a></sup>''', '''a Claude plan, or an API account for the CLI; cloud sessions need a plan and count against its limits<sup><a href="#s4">4</a></sup>''', '''a ChatGPT plan or an API key<sup><a href="#s34">34</a></sup>''', '''its own account; plans from Free to Ultra; models at API list price<sup><a href="#s11">11</a></sup>''']
+++
