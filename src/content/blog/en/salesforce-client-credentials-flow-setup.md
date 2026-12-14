---
title: "Salesforce Client Credentials Flow for Infrequent Jobs"
metaTitle: "Salesforce Client Credentials for Monthly and Annual Jobs"
description: "How external ERP and BI jobs that call Salesforce monthly or yearly use the client credentials flow: run-as user, secret rotation and emergency revocation."
pubDate: 2026-12-14
lang: en
slug: salesforce-client-credentials-flow-setup
translationKey: salesforce-client-credentials-rare-jobs
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, Client credentials, External Client Apps, Integration user, Interfaces, Secret rotation]
takeaways:
  - "An external job calling Salesforce via client credentials gets no refresh token. A new token at every run means the 30-day idle limit does not interrupt it."
  - "Every token carries the permissions of one fixed run-as user. Separate users by data access, owner, criticality and the need to shut one off alone."
  - "Anyone holding the client ID and secret gets a token. The secret belongs in the client's vault, and the job reads it at run time."
  - "For local external client apps, you rotate the secret through staged credentials in the REST API. Staged credentials expire after 30 days."
  - "Revoking tokens alone does not stop a leaked secret. Stop new tokens first, then revoke the existing ones."
faq:
  - q: "Does the Salesforce client credentials flow return a refresh token?"
    a: "No. According to Salesforce Help, the flow does not support refresh tokens and filters out the refresh_token scope. The integration requests a new access token with its client ID and secret whenever it needs one."
  - q: "Which URL does the client credentials flow use?"
    a: "The token endpoint of your My Domain, for example https://yourcompany.my.salesforce.com/services/oauth2/token. Salesforce Help states that login.salesforce.com and test.salesforce.com are not supported for this flow."
  - q: "Client credentials or JWT bearer for a job that runs once a year?"
    a: "Both work without refresh tokens. JWT bearer keeps the private key with the client and only the certificate in Salesforce, which many security teams prefer. Client credentials is simpler where the job tool accepts your own OAuth client and reads the secret from a managed vault."
  - q: "Can I rotate the secret of an external client app in Setup?"
    a: "For local external client apps, Salesforce documents rotation through the REST API, not through Setup. The user needs External Client App Developer and View Client Secret, and REST access to consumer secrets must be turned on in External Client App Settings. The documented process does not cover packaged external client apps."
  - q: "Which user license does the run-as user need?"
    a: "A license that covers the APIs and objects the job uses. For system-to-system integrations, Salesforce recommends the Salesforce Integration license with the Minimum Access - API Only Integrations profile; Enterprise, Unlimited and Performance Edition include five of these licenses."
draft: false
---

For ERP, BI and controlling jobs that call Salesforce monthly, quarterly or yearly without a person logging in, the Salesforce client credentials flow is often the simplest way to avoid expiring refresh tokens. It issues no refresh token. At every run, the job sends client ID and secret to the My Domain token endpoint and gets a new access token for a fixed run-as user. That requires a job tool that accepts your own OAuth client and protects the secret. The real work is the operating model: integration users with clear boundaries, the secret in the client's vault, planned rotation, an emergency path and a check before each run.

## Why infrequent jobs fit the client credentials flow

Since November 2026, Salesforce has been rolling out a 30-day idle limit for refresh tokens to production orgs. According to the [Salesforce knowledge article on the idle limit](https://help.salesforce.com/s/articleView?id=005461275&type=1), a refresh token that nobody uses for more than 30 days expires, and for integrations without refresh tokens the access token now lives at most 30 days after the last login. For infrequent integrations, the article recommends flows that issue no refresh tokens and advises against artificial activity to keep tokens alive.

This affects jobs such as a quarterly commission export or the price list upload every January. If their refresh token sits unused for more than 30 days, the next run fails and someone has to reauthorize the app. With the client credentials flow, the job logs in fresh each time, so the 30-day cap on the access token does not interrupt it:

```tabelle
title: Login options for a job that runs every 90 days
columns: | Refresh token flow | Client credentials | JWT bearer
What the job stores | Refresh token from a past login | Client ID and secret * | Client ID and private key
Login at each run | Refresh, fails after more than 30 idle days | New token from ID and secret * | New token from signed JWT
Acts as | The user who approved the app | Fixed run-as user | Pre-authorized user named in the JWT
What Salesforce knows | App registration and the issued refresh token | The same secret, readable by authorized admins | Certificate with the public key
note: Source: Salesforce Help on the client credentials flow and knowledge article 005461275. The table covers external systems that call Salesforce, not callouts from Salesforce.
```

The scope matters. The client credentials flow covers one case: an external system calls Salesforce without user interaction and always under the same user. Callouts from Salesforce to the ERP, exports a person starts in a BI tool with their own permissions, and SaaS connectors that only work with the vendor's own app need a different solution. The [Salesforce Help page on the client credentials flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_client_credentials_flow.htm&type=5) also states that scopes cannot be requested in the token call; they are set on the app.

## When is JWT bearer the better choice?

Both flows avoid refresh tokens. The difference lies in who holds which secret. With client credentials, the same secret exists in Salesforce and in the job tool, and anyone who copies it can get a token. With JWT bearer, the job signs a short assertion with its private key, and Salesforce only stores the certificate. Many security teams prefer that for critical ERP connections.

```pro-contra
pro: Client credentials fits when
- The job tool accepts your own client ID and secret, not only the vendor's app
- The secret sits in a managed vault the job reads at run time
- Rotation is planned and has a named owner on the client side
contra: JWT bearer fits better when
- Security policy forbids shared secrets for production integrations
- The integration already uses certificates, for example in a CI pipeline
- The private key can sit in a key store that never exports it
```

My rule in client programmes: take what the job tool supports well, and decide by who can protect and rotate the credential. A JWT setup with a private key in a shared folder is worse than client credentials with a secret in a proper vault. Some vendor-managed connectors support neither option with your own app; then the choice is between the vendor's app, another connector or middleware.

## Set up the external client app and the run-as user

Salesforce recommends external client apps for new integrations. Salesforce Help says the client credentials flow needs an external client app with OAuth settings and policies, the flow enabled and an integration user assigned as run-as user. The [Salesforce Architects blog on inbound governance](https://www.salesforce.com/blog/architecting-inbound-governance-external-client-apps/) adds the governance rules: a dedicated integration user per inbound integration, the Salesforce Integration license, permission sets for data access and admin pre-approval for permitted users.

```schritte
Integration user | Admin · 30 minutes
  Salesforce Integration license, profile Minimum Access - API Only Integrations, permission set with the objects and fields the job needs.
External client app | Admin · 20 minutes
  Local app, OAuth enabled, client credentials flow enabled, scope limited to API access.
Policies | Admin · 10 minutes
  Run-as user set, permitted users pre-authorized by the admin, IP restrictions enforced where the job runs from fixed addresses.
Vault and job | Integration team · 1 hour
  Client ID and secret into the client's vault, job requests a token from the My Domain endpoint at each run.
```

These durations cover the Salesforce configuration only. Security review, network approvals, vault onboarding and a test in a sandbox come on top.

The integration user matters more than the app. According to the [Salesforce developer blog on the integration user](https://developer.salesforce.com/blogs/2024/02/invoke-rest-apis-with-the-salesforce-integration-user-and-oauth-client-credentials), Enterprise, Unlimited and Performance Edition include five Salesforce Integration licenses, and the token carries exactly the permissions of the run-as user. Object and field permissions are only part of it: record access through sharing, price book access and product permission set licenses decide whether a write succeeds. How I move existing technical users to this license is described in [removing admin access from integration users](/en/blog/salesforce-integration-users-cleanup/).

How many integration users you need depends on the boundaries, not on the number of scheduled jobs. I separate them when data access, owner, criticality or the need to shut one off without the other differ. Twelve jobs that one middleware runs for the same owner with the same data access can share a user; the commission export and the price list upload usually cannot.

## Keep the secret in the client's vault and rotate it without downtime

Salesforce Help puts it plainly: anyone with the client ID and secret can get an access token. Salesforce therefore recommends changing the secret periodically, and immediately if it is compromised. For infrequent jobs, one detail decides whether rotation breaks them: the job reads the secret from the vault at run time. If the secret sits as a copy in a configuration screen of a job that runs once a year, every rotation creates a failure that appears months later.

For local external client apps, Salesforce documents [staging, rotating and deleting OAuth credentials](https://help.salesforce.com/s/articleView?language=en_US&id=xcloud.eca_stage_oauth_credentials.htm&type=5) through the REST API. The planned rotation runs in four steps: stage a new key and secret next to the active ones, put the new values into the vault and test a token request, rotate (this makes the staged credentials the active ones), and confirm that a token request with the old secret fails. According to the Salesforce Architects blog, this allows rotation without downtime. Staged credentials expire after 30 days unless someone deletes them first, so stage and rotate in the same change window. Connected apps use a different process: applying staged consumer details there revokes all existing access and refresh tokens of the app and can cause up to ten minutes of unstable behavior.

```eintrag Client credentials integration
Job and owner | Which business process runs, owners in IT and in the business
Run-as user | Integration user, permission sets, last permission review *
App and secret | External client app, vault path, who may read the secret
Rotation | Interval, last rotation, who stages and rotates
Next run | Date and pre-run check two working days before
note: If rotation, permission review and next run sit in one entry, a job that runs once a year has no blind spot between its runs.
```

This is the same principle I apply to DevOps tools: credentials and tool accounts belong to the client, not to a partner. Background in [why clients should own their DevOps tools](/en/blog/why-clients-should-own-their-devops-tools/).

## How do you cut off a client credentials integration in an emergency?

A leaked secret is a different case from planned rotation. Planned rotation avoids downtime; an emergency cut-off accepts that the job stops. The OAuth Usage page for external client apps lets an admin revoke a single token, all tokens of a user or all tokens of an app. That ends current sessions, but the holder of the secret requests a new token a minute later.

```hinweis achtung
In an emergency, stop new tokens first: deactivate the run-as user, turn off the flow in the app's OAuth settings or replace the secret. Then revoke the existing tokens in OAuth Usage, check logins, source IP addresses, API volume, exports and changes of the run-as user, and only then roll out new credentials. Decide in advance which of these is your kill switch, who may pull it and how the person on call is alerted at night.
```

This is where separate integration users pay off. If the commission export and the price list upload share a run-as user, deactivating it stops both, and the business has to decide under pressure which process may break.

## Monitor infrequent jobs on three levels

Login History and the OAuth Usage page show whether a job got a token. They do not show whether it did its work. For an infrequent job I watch three levels:

- **Token received.** With one integration user per integration, that user's Login History is the integration's login history. A run without a login entry did not get a token; where several jobs share a user, only the middleware log shows which job ran.
- **API processing succeeded.** The job's own log or the middleware shows failed calls, validation errors, record locks and API limits.
- **Business result reached.** Someone in the business checks the expected outcome, for example the new price list on the price book entries.

For a job that runs every 90 days or once a year, I add a pre-run check two working days before: request a token, read the records the job needs, confirm that permission sets and IP range still match. For a job that writes, that only covers part of it; write access, validation rules and record access need a test run with the same user in a sandbox with current data. The production check then covers secret, policy and IP range. None of this is artificial activity to keep a token alive, because the flow has no refresh token. It answers whether the next run will work while there is still time to fix it.

Worked example with illustrative figures: a machine manufacturer has three infrequent jobs from three different systems. The BI tool imports plan figures on the 1st of every month, middleware runs a quarterly commission export to controlling, and an ETL job loads the new price list each January. All three moved from refresh tokens to the client credentials flow, each with its own integration user and external client app, because owners and data access differ. The secrets sit in the company vault, rotated every six months by the integration team. In the sandbox test before the January load, the price list job fails: a permission set cleanup in October removed write access to price book entries. The fix takes ten minutes and happens two days before the run, not on the morning the sales team needs the new prices.

```vertiefung For developers
title: Token request, staged credentials and errors
- Token request: POST to https://yourdomain.my.salesforce.com/services/oauth2/token with grant_type=client_credentials, client_id and client_secret, or with the credentials in a Basic authorization header and only grant_type in the body. login.salesforce.com and test.salesforce.com are not supported.
- No refresh token: the refresh_token and offline_access scopes are filtered out. On INVALID_SESSION_ID, request a new token once and retry the call once. For other 401 responses and for invalid_client, read the OAuth error, stop and alert the owner.
- Staged credentials for local external client apps: find the app via /apps/oauth/usage, read the staged credentials URL via /apps/oauth/credentials/{appId}, POST to .../{consumerId}/staged, then PATCH the staged credential with {"command": "rotate"}; DELETE removes it. Requires External Client App Developer and View Client Secret plus the setting Allow access to External Client App consumer secrets via REST API.
- Only one staged credential per consumer: an existing one must be rotated or deleted before staging the next.
```

Many of these jobs still log in with the OAuth username-password flow, which Salesforce retires for connected apps on February 20, 2027; SOAP API login() follows its own schedule. The inventory for both is described in [Salesforce password integrations end in 2027](/en/blog/salesforce-password-integrations-end-2027/). If you want a second opinion on your interface list, my approach is on the page for [Salesforce integration](/en/services/salesforce-integration/).

## First step: move one infrequent job and write its register entry

Pick the infrequent job whose failure hurts most, usually the year-end or price list job. Create its integration user with a narrow permission set, an external client app with the client credentials flow and the secret in the vault, and fill in its register entry: owner, run-as user, vault path, rotation, next run and pre-run check. Run the job once in a sandbox, rotate the secret once there through staged credentials, and only then schedule the production run.
