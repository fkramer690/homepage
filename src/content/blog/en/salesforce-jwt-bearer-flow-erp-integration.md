---
title: "Salesforce JWT Bearer Flow for critical ERP integrations"
metaTitle: "Salesforce JWT Bearer Flow: renew certificates and keys"
description: "How to run an ERP integration on the Salesforce JWT Bearer Flow: private key in a key store, certificate renewal, key change and expiry monitoring."
pubDate: 2026-12-21
lang: en
slug: salesforce-jwt-bearer-flow-erp-integration
translationKey: salesforce-jwt-bearer-erp
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, JWT Bearer, External Client Apps, Certificates, Integrations, ERP]
takeaways:
  - "With the JWT Bearer Flow, Salesforce stores only a certificate. The private key stays on the ERP side, ideally in a key service that signs without exporting it."
  - "The flow never issues a refresh token, so nobody has to re-authorize after 30 idle days. The integration must still request a new token when one expires."
  - "An external client app holds one certificate. A second app gives a new key an overlap and a fallback; in one app the switch needs a coordinated cutover."
  - "Salesforce does not document whether an expired certificate is rejected. Plan renewal before the expiry date and test it in a sandbox before production."
  - "Keep end date, key ID and owner of each certificate in the integration inventory and let monitoring warn 90, 60 and 30 days before expiry."
faq:
  - q: "Does the Salesforce JWT Bearer Flow issue a refresh token?"
    a: "No. Salesforce Help states that the flow never issues a refresh token. The integration signs a new JWT and requests a new access token whenever the old one has expired or was revoked."
  - q: "Which audience does the JWT need for a Salesforce sandbox?"
    a: "For production the aud claim is https://login.salesforce.com, for a sandbox https://test.salesforce.com. For Experience Cloud users Salesforce documents the login URL of the site, in the form https://site.force.com/customers. The iss claim is the client ID of the app, sub is the Salesforce username."
  - q: "JWT Bearer or Client Credentials for an ERP integration?"
    a: "Both work without a refresh token. JWT Bearer pays off when the integration tool supports it and the private key can sit in a key service that signs without exporting it. Client Credentials is simpler when the tool only supports a client secret and reads it from a managed vault with staged rotation."
  - q: "Can an external client app hold two certificates for the JWT Bearer Flow?"
    a: "The metadata of an external client app has one certificate field. For a new key with overlap and fallback, set up a second app with the new certificate for the same integration user, switch the integration over and then retire the old app."
  - q: "How do I find out when the certificate expires?"
    a: "Read the end date from the certificate file, for example with openssl x509 -enddate, and put it into the integration inventory. Salesforce's JWT documentation describes no expiry warning, so an automated check in your own monitoring has to raise it."
draft: false
---

The Salesforce JWT Bearer Flow is the login I recommend for critical ERP integrations when the security team rules out shared secrets. The ERP side or the middleware signs a short JSON Web Token with its private key, and Salesforce checks the signature against a certificate stored in the external client app. Salesforce never sees the private key and never issues a refresh token. The effort sits in operations: the private key in the client's key store, a dedicated integration user, a planned certificate renewal before the expiry date and monitoring that warns early enough.

## Why JWT Bearer suits critical ERP integrations

Two changes at Salesforce push many ERP integrations to a new login method. Salesforce retires the OAuth Username-Password Flow for connected apps on February 20, 2027, and the inventory for that is in [Salesforce password integrations end in 2027](/en/blog/salesforce-password-integrations-end-2027/). In addition, refresh tokens now expire after 30 days without use. The [Salesforce knowledge article on the idle limit](https://help.salesforce.com/s/articleView?id=005461275&type=1) recommends flows without refresh tokens for infrequent integrations and names the JWT Bearer Flow as an example. Such flows are not exempt from the change: their access tokens are valid for at most 30 days after the last login, often less because of session policies, and the integration has to run the flow again when Salesforce answers with INVALID_SESSION_ID.

For server-to-server integrations the choice is usually between Client Credentials and JWT Bearer. The difference lies in who holds which secret:

```tabelle
title: Client Credentials or JWT Bearer for an ERP integration
columns: | Client Credentials | JWT Bearer *
What Salesforce stores | The same secret the integration uses | Only the certificate with the public key *
What the integration holds | Client ID and secret | Client ID and private key
Leak from the vault | Secret allows tokens until it is replaced | Exportable key: same risk. Signing service: nothing to copy, guard the right to sign *
Planned change | Staged secret via REST API, documented | Renew certificate; new key via second app or cutover in the same app
Refresh token | None | None
note: Sources: Salesforce Help on the JWT Bearer Flow and the Client Credentials Flow. The table covers external systems that call Salesforce, not calls from Salesforce to the ERP.
```

The [Salesforce Architects blog on inbound integrations](https://www.salesforce.com/blog/architecting-inbound-governance-external-client-apps/) calls the JWT Bearer Flow a high-assurance mechanism for server-side integrations and Client Credentials the standard for server-to-server integrations. The criticality of the business process alone does not decide the flow. I look at four criteria:

- **Tool support.** Can the integration tool or middleware build and sign a JWT itself, or does it only accept a client secret?
- **Key protection.** Can the private key sit in a key service that signs without exporting it? An exportable key file in a vault protects about as well as a client secret.
- **Change process.** Is there a named owner on the client side who renews certificates and secrets and is reminded automatically?
- **Recovery.** How quickly must the integration run again after a leak or a failed change?

For integrations whose failure or misuse stops orders, prices or deliveries, I choose JWT Bearer when all four answers fit: the tool signs, the key is not exportable, the renewal has an owner and the change has been tested once. If the tool only supports a client secret, Client Credentials with a properly managed vault and staged rotation is the better choice than a JWT setup with the private key in a shared folder.

## How does the Salesforce JWT Bearer Flow work?

The [Salesforce Help page on the JWT Bearer Flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_jwt_flow.htm&type=5) describes one request per login. The integration builds a JWT with four claims, signs it with RS256 and sends it to the token endpoint. Salesforce checks the signature, the expiry time and the user's approval, then returns an access token. There is no refresh token: the integration repeats the request whenever it needs a new token.

```kette
title: One login traced from key to access token
Private key | In the client's key store, signs with RS256
Signed JWT | iss = client ID, sub = username, aud = login URL, exp = a few minutes
Certificate | Stored in the external client app, public key only
Pre-authorized user | Integration user, approved through a permission set
Access token | Limited by the app's scopes and the user's permissions
note: Source: Salesforce Help on the JWT Bearer Flow. Scopes cannot be requested in the JWT; they come from the app.
```

Three details decide whether the first login works. The aud claim names the login URL (login.salesforce.com for production, test.salesforce.com for a sandbox), not the My Domain. The sub claim is the exact username of the integration user, and sandbox usernames carry the sandbox suffix. And the user needs prior approval: with the policy "Admin approved users are pre-authorized" the user gets access through a profile or permission set assigned to the app. I use a separate, otherwise empty permission set for this approval. If the functional permission set also approved the app, every later assignment of those rights would also allow the login.

## Set up the external client app and the integration user

Salesforce recommends external client apps for new integrations. The [Salesforce CLI guide to external client apps](https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html) lists the steps for the JWT Bearer Flow: enable JWT Bearer Flow under flow enablement, upload the certificate, set the permitted users to admin approved and assign the permission sets in the app policies.

```schritte
Key and certificate | Integration team
  Create the key pair in the client's key store, issue the certificate with a validity your security team accepts.
Integration user | Admin
  Own user for this integration, functional permission set with the objects and fields the ERP writes.
External client app | Admin
  Local app, OAuth enabled, JWT Bearer Flow on, certificate uploaded, scope limited to API access.
Pre-authorization | Admin
  Admin approved users are pre-authorized, a separate access permission set assigned to the app and the user.
Sandbox test | Integration team
  Login, read, write and a forced error with the sandbox user before production.
```

The effort depends less on these steps than on what surrounds them: an existing or new integration user, the connection to the key service, a sandbox with current data and the approval in the change advisory board.

The integration user matters more than the app. The api scope of the app allows API access in general; which objects and fields the token can read and write is decided by the user's permissions. A permission set with too many rights turns a well-protected key into a large risk. How I move existing technical users to the Salesforce Integration license and narrow permission sets is described in [cleaning up Salesforce integration users](/en/blog/salesforce-integration-users-cleanup/).

## Keep the private key in the client's key store

Besides the client ID and the username, an attacker needs only the private key or the right to sign with it. Both decide the security of the whole integration. The best option is a key service that signs on request: the integration sends the signing input of the JWT, header and payload, to the key service and attaches the signature it receives. [AWS KMS](https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html), for example, supports the RSASSA_PKCS1_V1_5_SHA_256 algorithm that RS256 requires. Then the question shifts from who can read the key to who may call the signing operation, from which systems, and whether those calls are logged. Not every integration tool can work with a remote signing service; this belongs to the tool support question. If the tool cannot use such a service, the key goes encrypted into the client's secret store and the job reads it on every run.

```hinweis achtung
The private key belongs to the client, not to the partner who builds the integration. Never in the repository, never in a shared folder, never in the configuration of a single job. Write down who may sign with the key, who may replace it and who decides in an emergency to remove the certificate from the app.
```

The same principle applies to DevOps tools: credentials and tool accounts belong to the client. More on that in [why clients should own their DevOps tools](/en/blog/why-clients-should-own-their-devops-tools/). CI pipelines that deploy to Salesforce use the same flow; the [Winter '27 pipeline article](/en/blog/salesforce-winter-27-what-changes-for-your-pipeline/) shows that variant.

## Renew the certificate or change the key before it expires

Every certificate has an end date. The Salesforce Help page on the JWT Bearer Flow does not say whether Salesforce rejects a JWT signed with a key whose certificate has expired. I plan as if it does, because I would rather lose a day of planning than a night of order imports. Three operations are often mixed up here: renewing the certificate for the same key, changing the key, and switching to a second app.

The [metadata of an external client app](https://developer.salesforce.com/docs/atlas.en-us.api_meta.meta/api_meta/meta_extlclntappglobaloauthsettings.htm) has one certificate field, so one app cannot accept two keys at the same time. Replacing the certificate switches all new logins at once. Access tokens issued before stay valid until they expire or are revoked. That leaves these ways:

- **Renew the certificate, keep the key.** A new certificate for the same key pair has a new end date but the same public key. Signatures from the running integration should therefore stay valid after the upload. Salesforce does not document this, so I test it in a sandbox: request a token directly before and after the upload, and keep the old certificate file ready to upload again. The key itself does not change, which is acceptable for a routine renewal but not after a suspected leak.
- **New key with a second app.** Set up a second external client app with the new certificate, pre-authorize the same access permission set, switch the integration to the new client ID and key, confirm the logins on the OAuth usage page of the new app and retire the old app afterwards. During the switch the integration can get tokens with both keys, and the old app remains the fallback until it is retired.
- **New key in the same app.** Upload the new certificate and switch the integration to the new key in the same change. Request a fresh token with the old key directly before the upload, which bridges the switch, and request one with the new key directly after. From the upload on, only the new key gets new tokens, and there is no fallback without uploading the old certificate again.

For an integration that only runs at night, the change in the same app during the day is acceptable. For an order import that runs every few minutes I prefer the second app. What matters is that the choice is made deliberately and in advance.

```eintrag ERP integration with JWT Bearer
Integration and owners | Business process, owners in IT and in the business
Integration user | User, permission sets, last rights review
App and certificate | External client app, end date and fingerprint of the uploaded certificate *
Private key | Key ID or alias, platform, who may sign and who may replace it
Next change | Warnings 90, 60 and 30 days before expiry, chosen way, last test
note: With the end date and automated warnings in one entry, the certificate renewal becomes a planned change instead of a night call.
```

Worked example with assumed numbers: a machine manufacturer runs three integrations on the JWT Bearer Flow, the order import from the ERP, the price list upload and a CI pipeline. All three certificates were issued on the same day with a validity of one year. Without monitoring all three would expire on the same day. With the entry above, a weekly job reads the end dates from the inventory and warns 90 days ahead; after every change the team compares the fingerprint in the inventory with the certificate in the app and records the last successful token request. The integration team renews the two ERP certificates for the same key in a routine change and uses the change of the pipeline certificate to move to a new key with a second app.

```vertiefung For developers
title: JWT claims, request and certificate checks
- Request: POST to /services/oauth2/token with grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer and assertion set to the signed JWT.
- Header {"alg":"RS256"}; claims iss (client ID), sub (username), aud (https://login.salesforce.com, https://test.salesforce.com or the login URL of the Experience Cloud site), exp in seconds since 1970. Salesforce allows three minutes of clock skew; an optional jti protects against replay.
- The certificate may not exceed 4 KB; Salesforce suggests a DER-encoded file if it does. The end date can be read with openssl x509 -enddate -noout -in cert.crt.
- A renewed self-signed certificate for the same key: openssl req -new -x509 -key existing.key -days 365 -out renewed.crt. If your company PKI issues the certificate, follow its rules for subject, key usage and validity. Check that the public key matches the one in the app before uploading.
- Without a refresh token, handle INVALID_SESSION_ID by requesting a new token once and retrying the call once. Stop and alert on other 401 responses and on invalid_grant.
```

## Who switches the integration off in an emergency?

A leaked private key is a different case from the planned change. The order matters, because removing the certificate only stops new tokens:

1. Stop new tokens: remove the certificate from the app, switch off the JWT Bearer Flow or freeze the integration user.
2. Revoke the tokens already issued. On the [OAuth usage page for external client apps](https://help.salesforce.com/s/articleView?id=sf.manage_external_client_app_usage.htm&language=en_US&type=5) an admin can revoke a single token, all tokens of one user or all tokens of the app.
3. Stop the ERP job, so it does not fill the logs with failed logins.
4. Create a new key pair in the key service, upload the certificate and check that a request with the old key fails.
5. Check the login history, the API volume and the changes made by the integration user, then restart the job.

Agree in advance who may trigger the first step and how that person is reached at night. Revoking tokens requires permissions to view external client apps and edit their policies, so a night-time contact without those permissions cannot act. With one integration user per integration, the emergency step stops only that integration and not the price upload along with it. The JWT Bearer Flow secures the login. Retries, idempotent processing and reconciliation after a failed run still have to be designed for the integration itself. If you would like a second opinion on your integration list, my approach is on the page on [Salesforce integration](/en/services/salesforce-integration/).

## First step: move the most critical ERP integration to JWT Bearer

Take the ERP integration whose failure hurts most, usually the order import. Create its integration user with a narrow permission set, generate the key pair in the client's key store and set up an external client app with the JWT Bearer Flow. Enter the integration into the inventory with owners, key ID, certificate end date and the automated warnings before expiry. Run it once in a sandbox, renew the certificate there once for the same key, and only then schedule the switch in production.
