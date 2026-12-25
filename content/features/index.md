+++
title = "features"
description = "What sulky does: a worktree per task, plans to approve, a diff per turn, hand-off to the native CLI, agents that hand work to agents, commits and pull requests, word that origin moved before you fetch, visible subagents and money, sessions that survive the daemon, and three ways in."

[[compare]]
  what = '''answering'''
  alone = '''One terminal tab per agent. You go and look.'''
  sulky = '''One inbox for every agent in every project, the most urgent first. Answer from the terminal UI, the CLI, the Mac app or a notification.'''

[[compare]]
  what = '''restarts'''
  alone = '''Close the tab and the agent stops.'''
  sulky = '''Each session lives in a shim process of its own. Restart or upgrade sulky and the agents keep working.'''

[[compare]]
  what = '''which agent'''
  alone = '''One vendor's CLI and its own config.'''
  sulky = '''Claude Code, Codex, OpenCode or Antigravity CLI, chosen per workspace. AGENTS.md and MCP servers are the same for each.'''

[[compare]]
  what = '''parallel tasks'''
  alone = '''Worktrees, branches, ports and dev servers set up by you.'''
  sulky = '''One command makes the worktree on <span class="code">sulky/&lt;name&gt;</span>, reserves a block of ports, runs your setup script and starts the agent. Name the branch yourself or let the first prompt do it, or start the same task in several projects at once.'''

[[compare]]
  what = '''approvals'''
  alone = '''Rules per tool, in each vendor's format.'''
  sulky = '''One set of project rules for every harness. Chained shell commands are never allowed by a rule.'''

[[compare]]
  what = '''what changed'''
  alone = '''git diff over the whole working tree.'''
  sulky = '''A diff per turn, each hunk naming the turn that wrote it. Rewind the conversation, the files or both.'''

[[compare]]
  what = '''many agents'''
  alone = '''Subagents of the same vendor.'''
  sulky = '''A planning agent proposes workspaces on other harnesses and models, each in the mode it should start in. You start them from the inbox, one by one or all at once; it prompts them and reads their answers.'''

[[compare]]
  what = '''the native CLI'''
  alone = '''You're in it, and only there.'''
  sulky = '''Hand a session to <span class="code">claude --resume</span> or <span class="code">codex resume</span>, and take it back later with its conversation.'''

[[compare]]
  what = '''money'''
  alone = '''Each vendor's own usage screen.'''
  sulky = '''Every workspace shows harness and billing. API-key sessions show their cost; the plan windows of every account share one line.'''

[[compare]]
  what = '''finishing'''
  alone = '''You commit, push and open the pull request.'''
  sulky = '''Commits carry an Assisted-by line per agent; pull requests open on GitHub, GitLab or Forgejo through their APIs; what landed is pruned, or archived on its own if the project asks.'''
+++
