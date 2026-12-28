---
title: "Agentforce Vibes, Claude Code, Codex or Copilot?"
metaTitle: "Agentforce Vibes, Claude Code or Copilot: the client decides"
description: "The coding agent for Salesforce is a client decision, not a developer preference: existing contracts, EU data residency, cost model and governance decide it."
pubDate: 2026-10-27
updatedDate: 2026-12-28
lang: en
slug: agentforce-vibes-claude-code-copilot
translationKey: vibes-claude-code-copilot-comparison
topic: devops
categories: [devops, ai]
tags: [ai coding, agentforce vibes, claude code, github copilot, data residency, partner governance]
takeaways:
  - "Only after contracts, EU data residency, cost model and governance does the model matter when picking a coding agent."
  - "Agentforce Vibes is not available in the Hyperforce EU Operating Zone. Orgs there choose between Copilot, Claude Code through a cloud provider and Codex."
  - "Anthropic's own API offers only US or global inference. Copilot has EU residency since April 2026 on Enterprise Cloud with data residency."
  - "Codex offers European residency only with ChatGPT Enterprise, for the app and CLI, and some processing can still run elsewhere. ChatGPT Business offers none."
  - "I recommend at most two approved coding agents, client-owned accounts and one primary rules file in the client's repository."
faq:
  - q: "Which coding agent is best for Salesforce development?"
    a: "I know of no public benchmark that answers this for Apex, LWC or Flow. Salesforce built its first official plugin for Claude Code, Agentforce Vibes runs inside your Salesforce contract, Copilot inside GitHub. Choose by contract, data residency and governance, then test on tasks from your own backlog."
  - q: "Can we use Agentforce Vibes in the EU?"
    a: "Yes for orgs outside the Hyperforce EU Operating Zone. Salesforce states that Vibes is not available in the EU Operating Zone and that data is handled within Salesforce's trust boundary and not stored after the session. Its billing page also says Vibes uses Data Cloud to store data, so get retention confirmed in writing."
  - q: "Is there an EU option for Claude Code?"
    a: "Not through Anthropic's own API, which offers US or global inference only. Claude Code can run through Amazon Bedrock in an EU region, or Claude models can be used through Copilot on GitHub Enterprise Cloud with EU data residency."
  - q: "Should the partner bring its own coding agent?"
    a: "I would not allow that by default. If the partner works with its own accounts, you do not control data residency, retention or offboarding. Give partner developers seats in your own GitHub, Claude or ChatGPT organization, or a Vibes license in your org."
draft: false
contactBrief: ai-coding
---

Choosing a coding agent for Salesforce, whether Agentforce Vibes, Claude Code, Codex or Copilot, is a client decision more than a developer preference. The facts on your side determine the choice: the contracts and tools you already run, whether code and prompts must be processed in the EU, the cost model you can control and the governance your IT security expects. If your org sits in the Hyperforce EU Operating Zone, Vibes is out. If EU processing is mandatory, Anthropic's own API is out, while Copilot or Bedrock remain options. Model quality decides among the options that remain.

## Why should the client decide, not the developer?

Developers and partners arrive with preferences. A nearshore team may know Claude Code, your internal developers may have Copilot in VS Code, and your Salesforce account executive will offer Agentforce Vibes. Each choice routes your source code, your metadata and sometimes test data from a sandbox to a model provider under a specific contract. For a manufacturer, that code contains discount approval logic, warranty rules and the interface definitions for SAP or proALPHA, and test data or configuration can include real dealer terms.

I know of no public Salesforce-specific evidence that ranks the tools reliably, and the tools share much of the same tooling. Salesforce describes its open skills library as [compatible with any coding agent](https://developer.salesforce.com/blogs/2026/06/the-salesforce-developers-guide-to-the-summer-26-release), naming Claude Code and Codex, and the Hosted MCP servers connect to any MCP-compatible client. Salesforce built its first official plugin for Claude Code: according to [Salesforce's announcement of August 19, 2026](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin), it bundles about 40 skills, three MCP servers, deployment validation hooks and a read-only architecture review agent. The feature comparison is in [chapter 4 of the AI masterclass](/en/masterclass/ai-salesforce/external-coding-agents/). This article covers the decision.

## Four questions that decide the coding agent for Salesforce

### 1. Which contracts and tools do you already have?

Every option depends on a contract you may already hold:

- **Agentforce Vibes** runs under your Salesforce contract: [$125 per user per month](https://www.salesforce.com/agentforce/developers/vibe-coding/pricing/) as a flat fee, or metered Flex Credits that "consume the same credits used by Agentforce".
- **GitHub Copilot** runs under GitHub. Since February 2026, Claude and Codex are [available as coding agents in Copilot Business](https://github.blog/changelog/2026-02-26-claude-and-codex-now-available-for-copilot-business-pro-users/), after Enterprise and Pro+, once an admin enables "Partner Agents". One contract then gives access to three agents, but the partner agents are integrations inside GitHub, not the same as Claude Code with the Salesforce plugin or the Codex CLI.
- **Claude Code** comes with every paid Claude plan. [Claude Enterprise](https://claude.com/pricing) costs $20 per seat per month, billed annually with a 20-seat minimum; the seat covers access only and [all usage is billed at API rates](https://support.claude.com/en/articles/9797531-what-is-the-enterprise-plan). Through Amazon Bedrock it is [billed per token to your AWS account](https://code.claude.com/docs/en/costs).
- **Codex** is part of [ChatGPT Business and Enterprise](https://openai.com/business/pricing/).

If one of these contracts already exists, procurement, data processing agreement and SSO are often in place. That saves weeks.

### 2. Must code and prompts be processed in the EU?

This is the question that removes options. What the vendors state on their own pages:

| Route | EU processing |
|---|---|
| Agentforce Vibes | [not available in the EU Operating Zone](https://developer.salesforce.com/docs/platform/agentforcevibes/guide/afv-faqs.html); data stays within Salesforce's trust boundary and is not stored after the session; the processing region is not stated |
| Claude Code, Anthropic API or Claude plans | [inference "us" or "global" only](https://platform.claude.com/docs/en/manage-claude/data-residency), workspace storage is US only |
| Claude Code through Amazon Bedrock | EU processing only with an EU geographic or in-region inference profile, never a global one; Claude Code uses the [`eu.` inference profiles in `eu-*` regions](https://code.claude.com/docs/en/amazon-bedrock.md); according to Anthropic, regional endpoints carry a [10 percent premium](https://platform.claude.com/docs/en/about-claude/pricing) |
| GitHub Copilot | [EU data residency since April 13, 2026](https://github.blog/changelog/2026-04-13-copilot-data-residency-in-us-eu-and-fedramp-compliance-now-available) on GitHub Enterprise Cloud with data residency, for generally available features including cloud agent and CLI (preview features only once GA), off by default and uses 10 percent more AI credits |
| Codex | data and inference residency on ChatGPT Enterprise only, region "Europe (EEA + Switzerland)"; [Codex app and CLI supported, Codex Web excluded](https://help.openai.com/en/articles/9903489); some non-GPU processing can run outside the region |

Two details matter for Salesforce teams. The [EU model list for Copilot](https://docs.github.com/en/enterprise-cloud@latest/admin/data-residency/github-copilot-with-data-residency) includes Claude Opus 5.5 and Sonnet 5.5, so a team can work with Claude models under EU processing without an AWS account. The second detail: "EU" at GitHub and OpenAI can include EFTA countries or Switzerland, so check that against your data protection policy. Whether the works council has to agree is a separate question, covered in [AI coding tools, works council and GDPR](/en/blog/ai-coding-tools-works-council-gdpr/).

```hinweis offen
For Vibes, Salesforce does not state a processing region, and its FAQ (not stored after the session) and billing page (Data Cloud stores data) appear to say different things. I would get region and retention from Salesforce in writing before your data protection officer signs off.
```

### 3. Which cost model can you control?

The tools differ less by price than by who can see the spending. Prices below are public US list prices as of November 9, 2026, before taxes and discounts:

- **Copilot** includes credits worth the seat price, [$19 or $39 per user](https://docs.github.com/en/copilot/tutorials/roll-out-at-scale/assign-licenses/choose-enterprise-plan), pooled across the enterprise, then $0.01 per credit. Admins set [budgets per enterprise, cost center and user](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/).
- **Claude Team** draws on a seat allowance; usage beyond it requires usage credits with spend limits. **Claude Enterprise** has no included allowance: every token is billed at API rates on top of the seat fee.
- **Claude Code on Bedrock** shows up in the AWS bill. Anthropic's analytics do not cover it, so per-user figures need OpenTelemetry or a gateway.
- **Vibes metered** draws from the same Flex Credit pool as your production agents. A partner team can eat the budget you planned for a dealer service agent.

The numbers for a full team, and whether client or partner should pay, are in [what AI coding costs in a Salesforce project](/en/blog/ai-coding-costs-salesforce-project/).

### 4. Which governance does your IT security expect?

- **Identity and audit.** Claude Enterprise adds SCIM, audit logs, a compliance API and custom retention to the SSO that Team already has. ChatGPT Business has SSO but no SCIM, no role-based access and no compliance API; Enterprise has all three.
- **Scope of use.** OpenAI lets admins [govern Codex Local and Codex Cloud separately](https://help.openai.com/en/articles/11369540), so you can allow the CLI and block delegated cloud tasks. Vibes can be [disabled for a production org](https://developer.salesforce.com/blogs/2025/12/five-pro-tips-for-using-agentforce-vibes) in Setup.
- **Training and retention.** Anthropic [does not train on code sent under commercial terms](https://code.claude.com/docs/en/data-usage). Standard retention is 30 days, Enterprise can set custom retention, and zero data retention is available to qualifying organizations for eligible products; on Bedrock the AWS settings apply. OpenAI does not use business inputs for training by default.
- **One primary rules file.** The Copilot coding agent [reads AGENTS.md and CLAUDE.md](https://github.blog/changelog/2025-08-28-copilot-coding-agent-now-supports-agents-md-custom-instructions), Codex reads AGENTS.md, and Claude Code reads CLAUDE.md, which can import AGENTS.md. One primary file can steer several tools if you wire it up and test it; see [the AI rules file for your Salesforce repository](/en/blog/ai-rules-file-salesforce-repository/).

## Worked example: two approved tools instead of four

Assume a machine builder with Sales Cloud, Service Cloud and Field Service in an EU org outside the EU Operating Zone, plus SAP S/4HANA and GitHub Enterprise Cloud. The data protection officer requires EU processing for code that contains dealer conditions. Two internal admins maintain flows, three internal developers build Apex and LWC, and a partner adds six nearshore developers for the dealer portal. This is a hypothetical example to show the method.

The requests on the table: the admins want Vibes, the internal developers want Copilot, the partner wants Claude Code on its own accounts and one developer asks for Codex.

How I would decide:

1. **Copilot Enterprise as the default for all nine developers**, with EU data residency enabled. It runs on the existing GitHub contract, partner developers get seats in the client's organization, and Claude Sonnet 5.5 is available under EU processing. I take Enterprise over Business because agent sessions burn credits and Enterprise includes $39 instead of $19 per seat. At list price, that is 9 × $39 = $351 a month including pooled credits, with 10 percent more credits per request.
2. **Vibes flat fee for the two admins** at 2 × $125 = $250 a month, on one condition: Salesforce confirms the processing region in writing. Until then the admins use Copilot.
3. **No partner accounts.** If the partner insists on Claude Code for the official plugin, it runs through the client's AWS account in an EU region, with a budget and OpenTelemetry.
4. **No Codex for now.** ChatGPT Business has no data residency, and Enterprise would be a third contract for one developer.

The result is two tools and one primary `AGENTS.md`, owned by the internal architect. How the partner contract reflects this is in [contract rules for partners coding with AI](/en/blog/partners-using-ai-coding-contract-rules/).

## When is each tool the wrong choice?

- **Agentforce Vibes:** the org sits in the EU Operating Zone; in Government Cloud Plus you need Anthropic models, hosted MCP servers or the browser IDE, which [Salesforce does not support there](https://developer.salesforce.com/docs/platform/agentforcevibes/guide/afv-government-cloud.html); metered use would compete with Flex Credits planned for agents; or much of the work is middleware and SAP mapping outside Salesforce.
- **Claude Code on Anthropic accounts:** EU inference is mandatory. Bedrock solves that, but you give up Anthropic's usage dashboards.
- **GitHub Copilot cloud and partner agents:** your repositories live outside GitHub, so these agents have nothing to work on. Copilot in the IDE and CLI still works.
- **Codex:** you only have ChatGPT Business and need EU processing, or the team wants Codex Web, which is excluded from residency even on Enterprise.

## First step: check EU Operating Zone and contracts in week 1

Setting these rules across several partners is part of my work in [partner governance](/en/services/partner-governance/) and [DevOps and release management](/en/services/devops-release-management/). A four-week technical evaluation can produce a recommendation; data protection, procurement and the works council may take longer:

```schritte
Take stock | Week 1
  Check whether the org sits in the EU Operating Zone and list the contracts you hold with Salesforce, GitHub, Anthropic, OpenAI and AWS.
Settle the rules | Week 2
  Settle the residency rule with data protection and start the works council process.
Approve | Week 3
  Approve at most two tools, all accounts in the client's name, and write the rules file.
Test | Week 4
  Run 10 to 15 backlog tasks through the approved tools and the same pipeline gates, as described in [quality gates for AI code](/en/blog/quality-gates-for-ai-code-salesforce-pipeline/).
```
