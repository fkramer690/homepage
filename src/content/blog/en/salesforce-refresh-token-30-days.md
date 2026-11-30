---
title: "Salesforce Refresh Token Expiration After 30 Idle Days"
metaTitle: "Salesforce Refresh Token 30 Days: Find Idle Integrations"
description: "Since November 2026, Salesforce rolls out a 30-day idle limit for refresh tokens. Which monthly, annual and seasonal integrations break and how to find them."
pubDate: 2026-11-30
lang: en
slug: salesforce-refresh-token-30-days
translationKey: salesforce-refresh-token-idle
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, Refresh token, Connected Apps, External Client Apps, Interfaces, Year-end]
takeaways:
  - "A job on the 1st of every month waits 31 days for its next run seven times a year. If each run refreshes the token once, that gap exceeds the limit."
  - "Tokens idle for 30 days at enforcement expired at once. An annual job that last refreshed its token in January 2026 fails at its next run."
  - "Login History and the OAuth Usage pages only show recent and active tokens. Only the interface list and the job schedulers are complete."
  - "Salesforce advises against artificial activity to keep tokens alive. Rare integrations need a reauthorization step or a flow without refresh tokens."
faq:
  - q: "When does a Salesforce refresh token expire?"
    a: "Since enforcement began in November 2026, a refresh token of a connected app or external client app expires when it has not been used for 30 days to get a new access token. Each such use resets the period, and Salesforce revokes the related access token when the refresh token expires."
  - q: "Can I extend the 30-day limit or switch it off?"
    a: "No. According to Salesforce, Customer Support can no longer change the setting once it is enforced. You can choose a shorter idle period, not a longer one."
  - q: "Which error does an integration get when the refresh token has expired?"
    a: "The token endpoint answers with the error invalid_grant and the description expired access/refresh token. Users of an interactive app are logged out of that app and have to log in to it again."
  - q: "Does the 30-day rule affect the Salesforce CLI?"
    a: "Yes, for logins that hold a refresh token. Salesforce enabled a 30-day idle timeout for the default CLI app on November 9, 2026, so the earliest expiry is in early December 2026. JWT logins, common in CI pipelines, hold no refresh token and are not affected."
draft: false
---

Salesforce began rolling out a 30-day idle limit for refresh tokens to production orgs on November 4, 2026. Idle means that the refresh token itself has not been used to get a new access token, whatever the job or interface did in between. After 30 idle days the token expires and its access token is revoked. Interfaces that refresh their tokens every day are usually safe. At risk are monthly, quarterly and annual integrations and devices used only for stocktaking. In manufacturing companies, these include the year-end jobs. Find them in the interface list and the job schedulers before their next run.

## What changed for Salesforce refresh tokens in November 2026?

A refresh token lets an integration get a new access token without a person logging in again. Many connected apps used the policy "Refresh token is valid until revoked", so a token issued years ago kept working. According to the [Salesforce article on the idle limit for refresh tokens](https://help.salesforce.com/s/articleView?id=005461275&type=1), that ends: Salesforce switches on the setting "Limit Idle Refresh Token Time-to-Live (TTL) to 30 Days" for connected apps and external client apps, including apps installed from packages; partner apps already enforce it. The [Winter '27 architect highlights on the Salesforce blog](https://www.salesforce.com/blog/winter-27-release-architect-highlights/) name the same production date.

```zeitleiste
2026-07 | Connected apps and external client apps created from July 2026 on enforce the limit
2026-10-21 | Rollout to sandboxes starts, org by org
2026-11-04 | Rollout to production, scratch and Developer Edition orgs starts
2026-11-09 | Default app of the Salesforce CLI gets the 30-day idle timeout
```

Three details matter for planning. The limit applies to each refresh token, so one user's active token does not keep another user's token of the same app alive. Tokens that were already idle for 30 days or more expired when the rule reached the org. And according to Salesforce, Customer Support can no longer change the setting once it is enforced. For flows that work without refresh tokens, Salesforce caps the access token at 30 days after the last login; the integration then runs its initial flow again.

The policy "valid until revoked" no longer applies. According to the [Salesforce Help page for connected apps](https://help.salesforce.com/s/articleView?language=en_US&id=xcloud.connected_app_limit_idle_ttl.htm&type=5), the user interface replaces it with "Expire refresh token if not used for" 30 days. You can set a shorter period, not a longer one. A fixed lifetime ("Expire refresh token after") still applies, but a token idle for 30 days expires earlier.

## Which integrations refresh their tokens less often than every 30 days?

Daily interfaces usually get checked first. Daily runs lower the risk, as long as the client also gets a new access token at least every 30 days. The larger risk sits in jobs that run a few times a year. Examples in manufacturing companies include jobs that only someone in controlling, sales operations or plant IT knows about:

```tabelle
title: Integrations at risk from the 30-day idle limit
columns: Rhythm | Typical integration | Why it can break
Monthly, fixed date | Plan figures from the BI tool on the 1st | Seven of twelve gaps are 31 days *
Quarterly | Commission or rebate export to controlling | 90 days between two runs
Twice a year | Stocktaking scanners or terminals | Devices stay off for months
Annual | Price list upload in January, year-end export | Last token use was a year ago *
After long absence | Mobile app of a user back from parental leave | Users are logged out of the app
note: Source for the behavior: Salesforce knowledge article 005461275. The rhythms are examples to check in your own org.
```

The monthly case is the least obvious. A job that runs on the 1st of each month waits 31 days after January, March, May, July, August, October and December. If the job uses its refresh token once per run and nothing else uses that token in between, it expires before the next run, even though the job is listed as "monthly" in every interface list. A job that uses its refresh token every four weeks normally stays under the limit, as long as no run fails or is postponed.

A holiday shutdown of two or three weeks does not break a daily interface on its own. It becomes a problem when a job was already idle before the shutdown, for example a monthly job that last ran on December 1 and whose January run is moved to January 7 because of the shutdown. That gap is 37 days.

## Find the affected integrations before they disappear from Setup

The Salesforce article names Login History and OAuth Usage in Setup. Both have limits: Login History holds up to six months, and the OAuth Usage pages show apps with active tokens, so a token that has already expired may no longer appear there. The inventory therefore starts outside Salesforce.

```schritte
Inventory | Architect · 1 hour
  List every integration from the interface list and the job schedulers of middleware, BI and ERP, with its next scheduled run.
Login History | Admin · 15 minutes
  Create a view with Application, Username, Login Time and Login Subtype, filter for OAuth Refresh Token (also for Hybrid Apps), note the last refresh per app and user.
OAuth Usage | Admin · 15 minutes
  Check Connected Apps OAuth Usage and the OAuth Usage page for external client apps, per user and, where the page shows it, per token.
Owner round | Owners · 1 week
  For every integration whose next run is 30 days or more after its last refresh, clarify the login method and who reauthorizes it.
```

A missing refresh entry in Login History is a reason to ask, not proof of expiry. The integration may use another flow, refresh under a different user or not have run in six months. What matters is the comparison of two dates per integration: the last refresh of its token and its next scheduled run.

```eintrag Integration in the interface list
Process and owner | Which business process stops, owners on the business and IT side
Next run | Date of the next scheduled run, rhythm *
Login method | OAuth flow, user behind the token, who holds secret or certificate
Reauthorization | Who reconnects it, through which screen, within which window
Monitoring | Who receives and acts on invalid_grant at the next token request
note: An integration whose next run is 30 days or more after its last refresh goes to the top of the list, including postponed or failed runs.
```

## What the error looks like when nobody expects it

A background integration with an expired refresh token gets the error invalid_grant with the description "expired access/refresh token" from the token endpoint. What people see depends on the tool: an empty report in the BI tool, an import that stops after the login step, a price list that was never updated, or a scanner that asks for a login in the middle of stocktaking. Users of an interactive app with refresh tokens are logged out of that app and have to log in to it again.

```hinweis achtung
Salesforce explicitly advises against creating artificial activity to keep tokens alive, for example a scheduled call every 25 days. Such a call hides the problem and keeps a long-lived token active whose lifetime the rule is meant to limit.
```

Give the service desk and plant IT this error text and the list of rare integrations. A ticket "price list import failed" then goes to the person who can reconnect the integration, instead of starting a search in the middleware.

## Which fix fits which integration

The Salesforce article recommends four measures: handle invalid_grant in the integration, monitor token requests and background jobs, plan a reauthorization process for integrations that run less often than every 30 days, or use a flow without refresh tokens such as the JWT bearer flow. Which of these fits depends on who has to approve the login:

```tabelle
title: Fix by login situation
columns: Situation | Fix | Who acts
Server job, no person needed | JWT bearer or client credentials, new token on each run * | Integration team
Login approved by a person | Reconnect before each run, as a step in the runbook * | Business owner
Third-party SaaS | Reconnect function and documentation from the vendor | Vendor provides, app owner reconnects and tests
Stocktaking devices | Named person logs devices in at the start of the count | Plant IT
note: Changing the login method needs a client that supports the flow and someone who owns and rotates the secret or certificate.
```

For server-to-server integrations without a person, the [Salesforce article on the username-password retirement](https://help.salesforce.com/s/articleView?id=005461279&type=1) recommends the client credentials flow. Both server flows should run under a dedicated integration user with narrow permissions; how I set these users up is described in [cleaning up Salesforce integration users](/en/blog/salesforce-integration-users-cleanup/). Before switching, check whether the source system supports the flow at all, whether the process needs a personal user's permissions and who can rotate and revoke the credentials. The job's rhythm alone does not justify a new login design.

Where a person has to approve the login, for example in a BI tool that reads data with the controller's permissions, a normal Salesforce login does not renew the integration. The owner reconnects it in the tool the day before the run and checks the result after the run. If a device fails to log in, also check whether the [restricted device flow](https://help.salesforce.com/s/articleView?id=005461280&type=1) is the cause, because both changes took effect within four weeks.

```vertiefung For developers
title: Error codes, policy values and the Salesforce CLI
- Token endpoint after idle expiry: {"error":"invalid_grant","error_description":"expired access/refresh token"}. Retry automatically only in non-interactive flows; otherwise raise an alert for the owner.
- Flows without refresh tokens after 30 days: INVALID_SESSION_ID on API calls, invalid_token on services/oauth2/singleaccess, {"active": false} on services/oauth2/introspect. Run the initial flow again.
- Connected app metadata: the policy "valid until revoked" must be changed by hand to specific_inactivity:30:DAYS. External client app policies: refreshTokenPolicyType SpecificInactivity, refreshTokenValidityPeriod 30, refreshTokenValidityUnit Days.
- Salesforce CLI: the default app PlatformCLI has had the 30-day idle timeout since November 9, 2026 for sf org login web and sfdx-url logins; the idle clock resets only when the refresh token is used for a new access token. JWT logins hold no refresh token and are not affected (GitHub forcedotcom/cli issue 3668).
```

Worked example with illustrative figures: a machine manufacturer lists 14 integrations from the interface list and the schedulers. Login History shows daily refreshes for nine of them; they only need an alert on invalid_grant. Three show no refresh in six months: a price list upload tool used every January, a quarterly commission export to controlling and an app for stocktaking scanners. The owners confirm that all three use refresh tokens and nothing else refreshed them, so their tokens have expired. The remaining two are a planning import on the 1st of each month and a dealer report every four weeks; the report stays under the limit. The planning import moves to the client credentials flow with its own integration user, the price list tool and the commission export get a reconnect step in their runbooks, and the scanners get a named person in the stocktaking checklist.

The same integrations are on the list for the next deadline: the [password integrations end in February 2027](/en/blog/salesforce-password-integrations-end-2027/). Both checks belong in the regular review of [release updates before enforcement](/en/blog/salesforce-release-updates-testing/). If you want a second opinion on your interface list, my approach is on the page for [Salesforce integration](/en/services/salesforce-integration/).

## First step: compare the last token refresh with the next scheduled run

Take the interface list and the job schedulers and add the next scheduled run to every integration. Then add the last entry with the subtype OAuth Refresh Token from Login History. Every integration whose next run is 30 days or more after its last refresh gets an owner, a confirmed login method and a dated action: reconnect, switch the flow or get a fix from the vendor. As of November 30, 2026, start with the jobs due in December and January.
