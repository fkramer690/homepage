---
title: "MCP and Salesforce interfaces for AI agents"
description: "Which MCP servers and interfaces Salesforce offers for AI agents, what the DX MCP Server end of life means, and who may read which data."
lang: en
slug: mcp-and-interfaces
translationKey: masterclass-03
chapter: 3
pubDate: 2026-10-27
updatedDate: 2026-11-16
short: "MCP and interfaces"
summary: "Which MCP servers and APIs connect AI agents to Salesforce, who reads which data through them and what the calls will cost."
takeaways:
  - "The local Salesforce DX MCP Server (@salesforce/mcp) reached end of life on 2 November 2026. Inventory your configurations and remove the entries."
  - "Hosted MCP Servers have been GA for Enterprise Edition and above since 29 April 2026, are off by default and run with the signed-in user's permissions."
  - "Hosted MCP has no service accounts and no machine-to-machine flows. Unattended night-time agents need the Agent API or a classic integration."
  - "The Salesforce docs do not say whether the Einstein Trust Layer applies when Claude reads data through Hosted MCP. The AI vendor contract is what counts."
  - "Since 2 December 2026 the rate card prices agent actions at 2 Flex Credits (standard) or 20 (advanced). Users acting as themselves get an allowance per seat."
articles: [salesforce-dx-mcp-server-end-of-life, mcp-explained-salesforce-it-leads, hosted-mcp-servers-data-access, flex-credits-agentforce-costs]
faq:
  - q: "What happened to the Salesforce DX MCP Server on 2 November 2026?"
    a: "According to the maintainers' notice (issue 46 in the forcedotcom/mcp repository), the local server has received no maintenance, support or releases since then. Since 2 November the npm package has been marked deprecated, but it stays installable. Pin version 0.30.15 and move to skills, the plugin and Hosted MCP."
  - q: "Can an AI agent read all Salesforce data through Hosted MCP?"
    a: "No. Every call runs with the object permissions, field-level security and sharing of the user who authorized the connection. The agent sees exactly what that person sees, and every action is attributed to them in the audit trail."
  - q: "Do MCP calls to Salesforce cost extra?"
    a: "According to the rate card of 2 December 2026, a standard agent action costs 2 Flex Credits ($0.01) and an advanced one 20 ($0.10). Agents acting as a signed-in user use an allowance per licensed user first, 5,000 actions a month in Core. Salesforce does not meter yet and gives 30 days' written notice before it starts."
draft: false
---

MCP (Model Context Protocol) is the standard way AI tools such as Claude, ChatGPT or Cursor work with Salesforce in 2026. The local Salesforce DX MCP Server reached end of life on 2 November 2026. Salesforce's hosted MCP servers have been GA since April 2026 and always act on behalf of a signed-in user. And agentic calls will cost Flex Credits once metering starts: since December 2026 the rate card lists 2 credits per standard and 20 per advanced agent action. My advice: start read-only, grant access per person, and settle the budget line before the rollout.

## What is MCP, and where does it sit in a Salesforce architecture?

MCP is an open protocol that lets an AI tool call other systems as tools: read records, run a query, start an action. The server describes which tools it offers; the client (Claude, ChatGPT, Cursor or Agentforce) decides when to use which. Since 2025 Salesforce has added MCP almost everywhere. For architecture work it helps to separate three directions:

1. **Coding agent to project and org.** A developer at your partner works with Claude Code, Codex, Cursor or Agentforce Vibes, and the agent reads metadata, deploys and runs tests. This is where the local DX MCP Server and the MCP servers in Salesforce's Claude Code plugin come in.
2. **External AI to your data.** Someone in your service back office asks Claude about the open cases for a machine. This is where the Hosted MCP Servers and "Salesforce in Claude" come in.
3. **Agentforce to other systems.** An Agentforce agent calls a tool outside Salesforce, such as an order lookup in the ERP. This is where Agentforce's MCP client and the route through MuleSoft and the API Catalog come in.

Interfaces without MCP still matter: the Agent API, which lets other systems call an Agentforce agent, the Models API for LLM calls from Apex, and the sf CLI, which runs deployments in the pipeline. MCP replaces none of them. [Chapter 1](/en/masterclass/ai-salesforce/terms-and-map/) sorts out the terms, and [MCP and Salesforce explained for IT leads](/en/blog/mcp-salesforce-explained-for-it-leads/) covers the decisions that sit with IT.

## The interfaces at a glance

| Interface | Who calls whom | Identity | Status November 2026 |
|---|---|---|---|
| Salesforce DX MCP Server, local (`@salesforce/mcp`) | coding agent to org and project | existing sf CLI login, orgs on an allowlist | end of life since 2 November 2026 |
| Claude Code plugin `salesforce-development` | Claude Code to metadata knowledge, Apex and SOQL language servers | local sf CLI login | released 19 August 2026 |
| Hosted MCP, sObject servers | external AI to records | signed-in user, OAuth with PKCE | GA since 29 April 2026 |
| Hosted MCP, custom servers | external AI to flows, Apex, API Catalog APIs, Agentforce agents | signed-in user | documented |
| Headless 360 MCP | external AI to Setup tasks | signed-in user, API 67.0 or later | beta since July 2026 |
| Salesforce in Claude | Claude to sales data, 37 skills | not described in the announcement | beta for all customers |
| Agentforce as MCP client | Agentforce to external tools | external and named credentials | announced as pilot in 2025, current status not documented |
| MuleSoft API via the API Catalog | Agentforce to ERP | named credentials, created automatically | documented route |
| Agent API | any system to an Agentforce agent | client credentials with a run-as user | documented |
| Models API | Apex to LLM | Salesforce login | goes through the Einstein Trust Layer |

Sources: [DX MCP Server end-of-life notice](https://github.com/forcedotcom/mcp/issues/46), [plugin announcement](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin), [Hosted MCP GA](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available), [custom servers](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/custom-servers.html), [agents as MCP tools](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/agentforce.html), [Headless 360 MCP](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/headless-360-mcp.html), [AIforce announcement](https://www.salesforce.com/news/stories/aiforce-announcement/), [MCP pilot 2025](https://developer.salesforce.com/blogs/2025/06/introducing-mcp-support-across-salesforce), [MCP registration in packages](https://developer.salesforce.com/docs/platform/pkg2-dev/guide/dev2gp-package-mcp-agentforce.html), [MuleSoft and API Catalog](https://developer.salesforce.com/blogs/2025/06/explore-mulesoft-for-agentforce-with-topic-center-and-api-catalog), [Agent API](https://developer.salesforce.com/docs/ai/agentforce/guide/agent-api-get-started.html), [Models API](https://developer.salesforce.com/docs/ai/agentforce/guide/models-api.html).

For a manufacturer three rows are urgent today: the DX MCP Server, because your partner probably uses it; the Hosted MCP Servers, because business teams will ask for Claude or ChatGPT on top of CRM data; and the route to the ERP, because order status, stock and prices live in SAP or proALPHA. Agentforce agents can only be exposed as MCP tools if they were built in the new Agent Script Builder; older agents have to be upgraded first.

## 2 November 2026: what the DX MCP Server end of life means for you

The maintainers' [end-of-life notice](https://github.com/forcedotcom/mcp/issues/46) says the local server `@salesforce/mcp` reached end of life on 2 November 2026 and receives no more maintenance, support or new releases. Since that day the npm registry has marked the package as deprecated. It stays installable, so pinned setups such as version 0.30.15 keep working, but without security fixes.

The notice names the open skills library `forcedotcom/sf-skills` as the replacement. Salesforce also published the [Claude Code plugin](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin) with about 40 of those skills and three MCP servers (salesforce-api-context, salesforce-metadata-experts, salesforce-lsp), and Hosted MCP for data access. The plugin announcement does not mention the DX MCP end of life. Treating all three as the successors is my reading, not a Salesforce statement.

As the client, the question that matters most is which permissions the old server has at your partner. For agents I would only allow fixed sandbox aliases, because two settings otherwise widen access without anyone noticing.

```vertiefung For developers
title: How the local DX MCP Server reaches orgs
According to the [Salesforce documentation](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_mcp.htm), it reads existing encrypted auth files and only reaches orgs allowlisted at start-up.

- In the [README](https://github.com/salesforcecli/mcp), `ALLOW_ALL_ORGS` grants access to all authorized orgs, production included, and Salesforce advises using it with caution.
- `DEFAULT_TARGET_ORG` is resolved again on every tool call: if the developer switches their default org, the agent silently works in the other one.
```

My plan now that the deadline has passed:

```schritte
Inventory
  Ask your partner to list which MCP configurations, machines and repositories contain the server.
Pin
  Set version 0.30.15 explicitly instead of `latest`, so the transition stays predictable.
Map
  Deploy and tests through the sf CLI and skills, metadata knowledge through the plugin, data access through Hosted MCP.
Run both in a sandbox
  Then remove the old entry and update the AI rules file in the repository.
```

The details are in [Salesforce DX MCP Server end of life](/en/blog/salesforce-dx-mcp-server-end-of-life/). The other tools Salesforce offers for AI-assisted development are in [chapter 2](/en/masterclass/ai-salesforce/salesforce-ai-development-tools/).

## Hosted MCP: who may read which data?

Salesforce released the Hosted MCP Servers on [29 April 2026 for every Enterprise Edition org and above](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available). They run on Salesforce infrastructure; an admin enables them in Setup under API Catalog and creates an External Client App with the `mcp_api` and `refresh_token` scopes. The [server reference](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/servers-reference.html) lists four sObject servers (All, Reads, Mutations, Deletes) plus servers for Data 360, Tableau Next and Headless 360.

The security model is strict, which works in manufacturers' favor. From the [security best practices](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/security-best-practices.html):

| Topic | Rule |
|---|---|
| Activation | Servers are off by default and have to be enabled deliberately. |
| Permissions | Every tool call runs with the object permissions, field-level security and sharing rules of the user who authorized the connection, and is attributed to that user in the audit trail. |
| User context | There are no service accounts, no machine-to-machine flows and no operation outside a user context. |
| Access | External Client Apps can be restricted to profiles and permission sets. |
| Logging | MCP traffic can be isolated in the API logs with `API_CLIENT_CATEGORY = SALESFORCE_HOSTED_MCP`. |
| Queries | Named Queries expose only predefined SOQL queries instead of free querying. |

Salesforce itself suggests starting with `sobject-reads` in a sandbox and calls it ["read-only, risk-free, and immediately useful"](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available). I agree: start read-only, add Mutations only after a test with sign-off, Deletes only with a good reason. For the [Headless 360 MCP server](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/headless-360-mcp.html), Salesforce recommends that the client asks for approval before any tool that changes org configuration or edits or deletes data.

This sets an architectural limit. A night-time agent that pre-sorts warranty claims without a human does not fit Hosted MCP. For that you have the Agent API, which uses client credentials and a run-as user, or a classic integration. I would treat that user like any integration user: its own permissions, no admin profile, regular reviews.

### The Einstein Trust Layer gap

```hinweis achtung
For the Models API, Salesforce states that all calls go through the [Einstein Trust Layer](https://developer.salesforce.com/docs/ai/agentforce/guide/models-api.html). In the Hosted MCP documentation I read, I find no matching statement for the case where an external model processes the responses. My reading: when Claude or ChatGPT reads cases and asset data through Hosted MCP, the AI vendor's contract and data processing govern that data. Salesforce checks permissions, not what happens to the data afterwards. That belongs in the data protection review before the first business team starts.
```

Then there is prompt injection. In [ForcedLeak](https://thehackernews.com/2025/09/salesforce-patches-critical-forcedleak.html) (CVSS 9.4, published September 2025), attackers hid instructions in the description field of a Web-to-Lead form, and Agentforce sent CRM data to an outside domain. Simon Willison calls the mix of private data, untrusted content and a way out the ["lethal trifecta"](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) and points out that MCP encourages exactly this mixing of tools. At manufacturers, outside text reaches the CRM through dealer portals, warranty claims and Email-to-Case. More in [Hosted MCP servers: who may read which data](/en/blog/salesforce-hosted-mcp-servers-data-access/) and [prompt injection in dealer portals](/en/blog/prompt-injection-dealer-portals-agentforce/).

## What do MCP calls to Salesforce cost?

The [Hosted MCP Servers overview](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/hosted-mcp-servers-overview.md) says: "intended only for customers with Flex Credits and you may be billed for server usage". Until November the rate card listed the meter "Headless Platform Interaction" with the rate TBA. The [Flex Credits rate card of 2 December 2026](https://www.salesforce.com/en-us/wp-content/uploads/sites/4/assets/pdf/Flex-Credits-Rate-Card-12.2.26.pdf) replaces it with agent actions: a standard action costs 2 Flex Credits ($0.01), an advanced one 20 ($0.10), for personal and enterprise agents alike. Salesforce explains the rules in its [announcement of 2 December 2026](https://www.salesforce.com/news/stories/agents-pricing-packaging-update/):

- **Standard** is "a single create, read, update or delete on one object, including metadata". Work across several objects or a call that triggers a Flow or Apex counts as **advanced**, also when a simple update fires a record-triggered Flow.
- **Personal agents** act as a signed-in user, for example Salesforce in Claude. They use a pooled monthly allowance per licensed user first: 12,500 actions in Max, 5,000 in Core and Advanced, 500 in Enterprise and Unlimited.
- **Enterprise agents** act for the whole organization and are metered from the first action.
- Discover and Describe calls are free, sandboxes stay free, and metering starts only after at least 30 days' written notice. Existing personal agents must be registered by 8 March 2027.

For planning, this means you can now calculate the price, provided you estimate the volume. Count users, questions per day and tool calls per question, because an agent often calls several tools for one answer. The worked numbers are in [MCP and API calls to Salesforce as a budget risk](/en/blog/flex-credits-agentforce-cost-per-action/), and the cost models as a whole in [chapter 7](/en/masterclass/ai-salesforce/costs-and-tokens/).

## Walk-through: service data in Claude at a machine builder

Assume a machine builder with Service Cloud, SAP S/4 and an implementation partner whose six developers work with Claude Code. All numbers are assumptions. The head of service wants 25 people in the service back office to ask Claude about open cases, the installed base and warranty status.

This is how I would approach it:

| Step | What I would do |
|---|---|
| Partner first | Inventory the remaining DX MCP entries now, pin 0.30.15 and switch the sandboxes to the plugin and skills. No agent is given access to a production org. |
| Start read-only | Enable only `sobject-reads`, restrict the External Client App to a dedicated permission set, test in a sandbox first. For serial number lookups, use a Named Query instead of free SOQL. |
| ERP stays deterministic | Order status and delivery dates from SAP are retrieved through a MuleSoft API in the API Catalog, not from a model interpreting tables. The route is described in [Agentforce and SAP order status](/en/blog/agentforce-sap-order-status-mulesoft/). |
| Estimate volume | Assume 25 people, 20 questions a day, four tool calls per question and 21 working days: that is 42,000 calls a month. The 25 people act as themselves, so these are personal agents. With 80 Core users the pooled allowance is 400,000 actions a month, enough for this volume. Without the allowance, 42,000 standard actions would cost 84,000 credits, $420 a month. |
| Settle data protection | The contract with Anthropic and sign-off from data protection and the works council come before the start, because in my reading the Trust Layer does not apply here. |

## Which decisions sit with the IT lead?

Salesforce puts the setup at under 30 minutes. The real work is in five decisions:

| Decision | Question |
|---|---|
| Servers | Which servers are enabled, and who may enable new ones? |
| Users | Which users are given access, through which permission set? |
| Data | Which data is readable, which is writable, and where does a Named Query do the job? |
| Models and contracts | Which are approved: Claude, ChatGPT, a model through a cloud provider in the EU? |
| Budget | Who pays for agent actions beyond the allowance, the business unit or IT? |

These questions are part of my work on [Salesforce integration](/en/services/salesforce-integration/). [Chapter 4](/en/masterclass/ai-salesforce/external-coding-agents/) covers the external coding agents your partner can use, and the [masterclass overview](/en/masterclass/ai-salesforce/) lists all chapters.
